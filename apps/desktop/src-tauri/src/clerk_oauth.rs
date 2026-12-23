//! Clerk sign-in as a native OAuth client: Authorization Code + PKCE
//! (RFC 8252, RFC 7636) against the instance's own OAuth endpoints.
//!
//! # Why this exists next to the `/bridge` page
//!
//! The bridge page (`loopback_auth.rs`) runs Clerk JS on
//! `http://127.0.0.1:<port>` and asks it for the session. That works with a
//! Clerk **development** instance, which hands the session over on the URL
//! (`__clerk_db_jwt`). A **production** instance keeps it in a `SameSite=Lax`
//! cookie on its own domain, which a browser never sends from `127.0.0.1`, so
//! the bridge always ends in `no_session` there. Here nothing depends on a
//! cookie: the redirect carries a one-time code, and only the process holding
//! the PKCE verifier can redeem it.
//!
//! # What crosses which boundary
//!
//! * The **code** travels on the loopback URL. It is single use, expires in
//!   minutes and is worthless without the verifier.
//! * The **verifier** never leaves this process except in the token request.
//! * The **ID token** is what we keep: it goes to `/license/issue`, which
//!   verifies its signature, issuer and audience. The access and refresh tokens
//!   in the same response are never read, stored or logged.

use std::collections::HashMap;
use std::time::Duration;

use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use base64::Engine as _;
use git_core::{AdgitterError, AdgitterResult};
use percent_encoding::{utf8_percent_encode, NON_ALPHANUMERIC};
use sha2::{Digest, Sha256};

/// `openid` makes Clerk return an ID token; the other two put the display name,
/// avatar, username and email in it.
const SCOPES: &str = "openid profile email";

/// Budget for the token request.
const EXCHANGE_TIMEOUT: Duration = Duration::from_secs(30);

/// Longest display field and avatar URL passed on, the same caps as the bridge
/// page's.
const MAX_FIELD: usize = 256;
const MAX_AVATAR: usize = 512;

/// One sign-in's half of the PKCE exchange, kept until the code arrives.
///
/// No `Debug`: it holds the verifier.
pub struct CodeExchange {
    /// `https://<frontend-api-host>`, which is also the ID token's issuer.
    issuer: String,
    client_id: String,
    redirect_uri: String,
    verifier: String,
}

/// An OAuth client id as Clerk mints them. It is put in a URL and compared with
/// the ID token's audience, so anything outside this charset is a mistake in the
/// build's configuration.
fn valid_client_id(id: &str) -> bool {
    !id.is_empty()
        && id.len() <= 128
        && id
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-'))
}

/// `base64url(sha256(verifier))`, the S256 challenge.
fn s256(verifier: &str) -> String {
    URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()))
}

impl CodeExchange {
    /// Start an exchange for the instance at `frontend_api` (already validated
    /// by the caller, see `loopback_auth::clerk_frontend_api`).
    ///
    /// `verifier` must be a fresh CSPRNG value of 43 to 128 unreserved
    /// characters; `loopback_auth::new_nonce` is 64 hex digits.
    pub fn new(
        frontend_api: &str,
        client_id: &str,
        redirect_uri: String,
        verifier: String,
    ) -> AdgitterResult<Self> {
        if !valid_client_id(client_id) {
            return Err(AdgitterError::Internal(
                "sign-in cannot start: the Clerk OAuth client id is malformed.".into(),
            ));
        }
        Ok(Self {
            issuer: format!("https://{frontend_api}"),
            client_id: client_id.to_string(),
            redirect_uri,
            verifier,
        })
    }

    /// The page to open in the system browser.
    pub fn authorize_url(&self, state: &str) -> String {
        let query = [
            ("response_type", "code"),
            ("client_id", self.client_id.as_str()),
            ("redirect_uri", self.redirect_uri.as_str()),
            ("scope", SCOPES),
            ("state", state),
            ("code_challenge", s256(&self.verifier).as_str()),
            ("code_challenge_method", "S256"),
        ]
        .iter()
        .map(|(k, v)| format!("{k}={}", utf8_percent_encode(v, NON_ALPHANUMERIC)))
        .collect::<Vec<_>>()
        .join("&");
        format!("{}/oauth/authorize?{query}", self.issuer)
    }

    /// Redeem `code` and return the parameters the frontend's sign-in expects:
    /// `token` (the ID token) plus whatever display profile it carries.
    ///
    /// Consumes the exchange: a code and its verifier are single use. Errors
    /// name the HTTP status at most, never the response body.
    pub async fn redeem(self, code: &str) -> AdgitterResult<HashMap<String, String>> {
        #[derive(serde::Deserialize)]
        struct TokenResponse {
            id_token: Option<String>,
        }

        let failed = |e: reqwest::Error| {
            crate::commands::http_error("sign-in token request failed", e.without_url())
        };
        let response = reqwest::Client::builder()
            .timeout(EXCHANGE_TIMEOUT)
            // The code and verifier go to this one endpoint and nowhere else.
            .redirect(reqwest::redirect::Policy::none())
            .build()
            .map_err(failed)?
            .post(format!("{}/oauth/token", self.issuer))
            .form(&[
                ("grant_type", "authorization_code"),
                ("client_id", self.client_id.as_str()),
                ("redirect_uri", self.redirect_uri.as_str()),
                ("code_verifier", self.verifier.as_str()),
                ("code", code),
            ])
            .send()
            .await
            .map_err(failed)?;
        let status = response.status();
        if !status.is_success() {
            return Err(AdgitterError::Internal(format!(
                "sign-in token request was refused ({status})"
            )));
        }
        let token = response
            .json::<TokenResponse>()
            .await
            .map_err(failed)?
            .id_token
            .filter(|t| !t.is_empty())
            .ok_or_else(|| {
                AdgitterError::Internal(
                    "sign-in returned no ID token; the OAuth application needs the openid scope"
                        .into(),
                )
            })?;
        let mut params = self.profile(&token)?;
        params.insert("token".into(), token);
        Ok(params)
    }

    /// Check that the ID token is from this instance and for this client, and
    /// read the display profile out of it.
    ///
    /// The signature is not checked here: the token came straight from the
    /// issuer over TLS (OpenID Connect Core 3.1.3.7), and the licence server
    /// verifies it before anything is granted. The profile is display data only.
    fn profile(&self, token: &str) -> AdgitterResult<HashMap<String, String>> {
        let bad = || AdgitterError::Internal("sign-in returned an unusable ID token".into());
        let claims: serde_json::Value = token
            .split('.')
            .nth(1)
            .and_then(|payload| URL_SAFE_NO_PAD.decode(payload).ok())
            .and_then(|bytes| serde_json::from_slice(&bytes).ok())
            .ok_or_else(bad)?;
        let for_us = match &claims["aud"] {
            serde_json::Value::String(aud) => *aud == self.client_id,
            serde_json::Value::Array(auds) => auds.iter().any(|a| a == self.client_id.as_str()),
            _ => false,
        };
        if !for_us || claims["iss"] != self.issuer.as_str() {
            return Err(bad());
        }

        let mut out = HashMap::new();
        let mut add = |key: &str, claim: &str, cap: usize| {
            let value = claims[claim].as_str().unwrap_or_default().trim();
            if !value.is_empty() {
                out.insert(key.to_string(), value.chars().take(cap).collect());
            }
        };
        add("name", "name", MAX_FIELD);
        add("username", "preferred_username", MAX_FIELD);
        if claims["email_verified"] != false {
            add("email", "email", MAX_FIELD);
        }
        if claims["picture"]
            .as_str()
            .is_some_and(|p| p.starts_with("https://") && p.len() <= MAX_AVATAR)
        {
            add("avatar", "picture", MAX_AVATAR);
        }
        Ok(out)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::{BufRead, BufReader, Read, Write};
    use std::net::TcpListener;

    const CLIENT: &str = "abc123XYZ";
    const REDIRECT: &str = "http://127.0.0.1:47821/callback";
    /// RFC 7636 Appendix B.
    const VERIFIER: &str = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
    const CHALLENGE: &str = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";

    fn exchange() -> CodeExchange {
        CodeExchange::new(
            "clerk.example.com",
            CLIENT,
            REDIRECT.into(),
            VERIFIER.into(),
        )
        .expect("valid exchange")
    }

    fn id_token(claims: serde_json::Value) -> String {
        format!(
            "e30.{}.sig",
            URL_SAFE_NO_PAD.encode(claims.to_string().as_bytes())
        )
    }

    /// Redeem a code against a one-request token endpoint on a loopback port.
    /// `body` gets the issuer the token has to name. Returns the result plus
    /// the request line and form body the endpoint received.
    fn redeem_against(
        status: &'static str,
        body: impl FnOnce(&str) -> String,
    ) -> (AdgitterResult<HashMap<String, String>>, String, String) {
        let listener = TcpListener::bind(("127.0.0.1", 0)).unwrap();
        let mut ex = exchange();
        ex.issuer = format!("http://{}", listener.local_addr().unwrap());
        let body = body(&ex.issuer);
        let server = std::thread::spawn(move || {
            let (mut stream, _) = listener.accept().unwrap();
            let mut reader = BufReader::new(stream.try_clone().unwrap());
            let (mut first, mut len) = (String::new(), 0usize);
            reader.read_line(&mut first).unwrap();
            loop {
                let mut line = String::new();
                reader.read_line(&mut line).unwrap();
                if line.trim_end().is_empty() {
                    break;
                }
                if let Some(v) = line.to_ascii_lowercase().strip_prefix("content-length:") {
                    len = v.trim().parse().unwrap();
                }
            }
            let mut sent = vec![0u8; len];
            reader.read_exact(&mut sent).unwrap();
            write!(
                stream,
                "HTTP/1.1 {status}\r\nContent-Type: application/json\r\n\
                 Content-Length: {}\r\nConnection: close\r\n\r\n{body}",
                body.len()
            )
            .unwrap();
            (first, String::from_utf8(sent).unwrap())
        });
        let result = tauri::async_runtime::block_on(ex.redeem("one-time-code"));
        let (line, sent) = server.join().unwrap();
        (result, line, sent)
    }

    fn token_body(claims: serde_json::Value) -> String {
        serde_json::json!({
            "access_token": "ACCESS",
            "refresh_token": "REFRESH",
            "id_token": id_token(claims),
        })
        .to_string()
    }

    #[test]
    fn the_authorize_url_carries_the_challenge_and_never_the_verifier() {
        let url = exchange().authorize_url("the-state");
        let (base, query) = url.split_once('?').unwrap();
        assert_eq!(base, "https://clerk.example.com/oauth/authorize");
        let q = crate::loopback_auth::parse_query(query);
        assert_eq!(q["response_type"], "code");
        assert_eq!(q["client_id"], CLIENT);
        assert_eq!(q["redirect_uri"], REDIRECT);
        assert_eq!(q["scope"], "openid profile email");
        assert_eq!(q["state"], "the-state");
        assert_eq!(q["code_challenge"], CHALLENGE);
        assert_eq!(q["code_challenge_method"], "S256");
        assert!(!url.contains(VERIFIER));
    }

    #[test]
    fn refuses_a_malformed_client_id() {
        for bad in ["", "a b", "a&scope=x", "a\"b", &"a".repeat(129)] {
            assert!(
                CodeExchange::new("clerk.example.com", bad, REDIRECT.into(), VERIFIER.into())
                    .is_err(),
                "{bad:?}"
            );
        }
    }

    #[test]
    fn redeems_the_code_with_the_verifier_and_returns_only_the_id_token() {
        let (result, line, sent) = redeem_against("200 OK", |iss| {
            token_body(serde_json::json!({
                "iss": iss, "aud": CLIENT, "sub": "user_1",
                "name": " Ada Lovelace ", "preferred_username": "ada",
                "email": "ada@example.com", "email_verified": true,
                "picture": "https://img.clerk.com/a.png",
            }))
        });
        assert!(line.starts_with("POST /oauth/token "), "{line}");
        let form = crate::loopback_auth::parse_query(&sent);
        assert_eq!(form["grant_type"], "authorization_code");
        assert_eq!(form["code"], "one-time-code");
        assert_eq!(form["code_verifier"], VERIFIER);
        assert_eq!(form["client_id"], CLIENT);
        assert_eq!(form["redirect_uri"], REDIRECT);

        let params = result.unwrap();
        assert!(params["token"].starts_with("e30."));
        assert_eq!(params["name"], "Ada Lovelace");
        assert_eq!(params["username"], "ada");
        assert_eq!(params["email"], "ada@example.com");
        assert_eq!(params["avatar"], "https://img.clerk.com/a.png");
        assert!(!params.values().any(|v| v == "ACCESS" || v == "REFRESH"));
    }

    #[test]
    fn a_bare_profile_still_signs_in() {
        let (result, ..) = redeem_against("200 OK", |iss| {
            token_body(serde_json::json!({
                "iss": iss, "aud": [CLIENT], "name": null,
                "email": "x@example.com", "email_verified": false,
                "picture": "http://plain.example/a.png",
            }))
        });
        let params = result.unwrap();
        assert_eq!(params.len(), 1, "only the token: {:?}", params.keys());
    }

    #[test]
    fn refuses_a_token_for_another_client_or_issuer() {
        for (aud, iss) in [
            (serde_json::json!("other-client"), None),
            (serde_json::Value::Null, None),
            (serde_json::json!(CLIENT), Some("https://evil.example")),
        ] {
            let (result, ..) = redeem_against("200 OK", |ours| {
                token_body(serde_json::json!({ "iss": iss.unwrap_or(ours), "aud": aud }))
            });
            assert!(result.is_err());
        }
    }

    #[test]
    fn a_refused_exchange_is_an_error_that_does_not_quote_the_response() {
        let (result, ..) = redeem_against("400 Bad Request", |_| {
            r#"{"error":"invalid_grant","error_description":"SECRET-DETAIL"}"#.into()
        });
        let message = result.unwrap_err().to_string();
        assert!(message.contains("400"), "{message}");
        assert!(!message.contains("SECRET-DETAIL"), "{message}");

        let (result, ..) = redeem_against("200 OK", |_| r#"{"access_token":"ACCESS"}"#.into());
        let message = result.unwrap_err().to_string();
        assert!(message.contains("openid"), "{message}");
        assert!(!message.contains("ACCESS"), "{message}");
    }
}

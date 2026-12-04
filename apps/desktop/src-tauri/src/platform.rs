//! OS-specific helpers behind one API. Everything that has to branch on the
//! operating system (modifier polling, machine identity, subprocess spawning)
//! lives here so the rest of the crate stays platform-neutral.

use std::process::Command;

/// Live hardware modifier-key state, as reported by `modifier_flags`.
#[derive(serde::Serialize)]
pub struct ModifierFlags {
    pub shift: bool,
    pub alt: bool,
    pub meta: bool,
    pub ctrl: bool,
}

/// A [`Command`] that never flashes a console window on Windows
/// (`CREATE_NO_WINDOW`). Identical to `Command::new` elsewhere.
pub fn hidden_command(program: impl AsRef<std::ffi::OsStr>) -> Command {
    #[allow(unused_mut)]
    let mut cmd = Command::new(program);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
    cmd
}

/// Hardware modifier state: `Some` on macOS only, where WKWebView delivers no
/// key events during a native drag. Other platforms populate `DragEvent`'s
/// own modifier flags, so there is nothing to poll.
pub fn modifier_flags() -> Option<ModifierFlags> {
    #[cfg(target_os = "macos")]
    {
        Some(macos_modifiers::current())
    }
    #[cfg(not(target_os = "macos"))]
    {
        None
    }
}

/// Reads the live hardware modifier state via `CGEventSourceFlagsState`,
/// which — unlike `NSEvent.modifierFlags` or any event-delivery-based API —
/// queries the window server directly and stays accurate even when the page
/// (and even AppKit's own event queue, since a drag session runs its own
/// runloop mode) is receiving no key events whatsoever. Kept dependency-free:
/// a raw `extern "C"` binding to the CoreGraphics framework rather than a
/// crate, since this is the only native call the desktop app needs.
#[cfg(target_os = "macos")]
mod macos_modifiers {
    use super::ModifierFlags;

    #[link(name = "CoreGraphics", kind = "framework")]
    extern "C" {
        fn CGEventSourceFlagsState(state_id: i32) -> u64;
    }

    /// `kCGEventSourceStateHIDSystemState` — the PHYSICAL keyboard state as
    /// seen by the HID system. Deliberately NOT the combined-session state
    /// (`kCGEventSourceStateCombinedSessionState` = 0): that one ORs in
    /// synthetic modifier events posted by ANY process in the login session
    /// (IMEs, key remappers, automation tools), and a latched synthetic
    /// Shift once made a real user's plain drag resolve as rebase. The
    /// gesture grammar wants exactly what the user's fingers are doing, so
    /// query the hardware state only.
    const HID_SYSTEM_STATE: i32 = 1;
    pub(super) const SHIFT_MASK: u64 = 0x0002_0000;
    pub(super) const CTRL_MASK: u64 = 0x0004_0000;
    pub(super) const ALT_MASK: u64 = 0x0008_0000;
    pub(super) const CMD_MASK: u64 = 0x0010_0000;

    pub(super) fn from_flags(flags: u64) -> ModifierFlags {
        ModifierFlags {
            shift: flags & SHIFT_MASK != 0,
            alt: flags & ALT_MASK != 0,
            meta: flags & CMD_MASK != 0,
            ctrl: flags & CTRL_MASK != 0,
        }
    }

    pub fn current() -> ModifierFlags {
        // SAFETY: CGEventSourceFlagsState takes a plain integer state id and
        // returns a plain integer bitmask — no pointers, no aliasing, no
        // preconditions beyond the CoreGraphics framework being linked (it
        // always is, transitively, on macOS). Safe to call from any thread.
        let flags = unsafe { CGEventSourceFlagsState(HID_SYSTEM_STATE) };
        from_flags(flags)
    }
}

#[cfg(all(test, target_os = "macos"))]
mod macos_modifiers_tests {
    use super::macos_modifiers::{from_flags, ALT_MASK, CMD_MASK, CTRL_MASK, SHIFT_MASK};

    #[test]
    fn decodes_the_hardware_modifier_bitmask() {
        // Querying CGEventSourceFlagsState needs an interactive WindowServer
        // session and can block a headless test runner. Test the pure decode
        // here; `current` is intentionally only the thin FFI read above it.
        let flags = from_flags(SHIFT_MASK | ALT_MASK | CMD_MASK | CTRL_MASK);
        assert!(flags.shift);
        assert!(flags.alt);
        assert!(flags.meta);
        assert!(flags.ctrl);

        let empty = from_flags(0);
        assert!(!empty.shift);
        assert!(!empty.alt);
        assert!(!empty.meta);
        assert!(!empty.ctrl);
    }
}

/// A human-readable name for this machine, for the account's device list.
///
/// macOS carries the name the user chose in Sharing settings (`scutil`).
/// Windows has `COMPUTERNAME`; Linux has `/etc/hostname`, then `hostname`,
/// then `$HOSTNAME`. Falls back to the OS name, which is honest rather than
/// wrong — the id, not the name, is what binds a licence.
pub fn device_name() -> String {
    let nonempty = |s: String| {
        let s = s.trim().to_string();
        (!s.is_empty()).then_some(s)
    };
    #[cfg(target_os = "macos")]
    {
        if let Some(name) = hidden_command("/usr/sbin/scutil")
            .args(["--get", "ComputerName"])
            .output()
            .ok()
            .and_then(|o| nonempty(String::from_utf8_lossy(&o.stdout).into_owned()))
        {
            return name;
        }
    }
    #[cfg(target_os = "windows")]
    {
        if let Some(name) = std::env::var("COMPUTERNAME").ok().and_then(nonempty) {
            return name;
        }
    }
    #[cfg(not(any(target_os = "macos", target_os = "windows")))]
    {
        #[cfg(target_os = "linux")]
        if let Some(name) = std::fs::read_to_string("/etc/hostname")
            .ok()
            .and_then(nonempty)
        {
            return name;
        }
        if let Some(name) = hidden_command("hostname")
            .output()
            .ok()
            .filter(|o| o.status.success())
            .and_then(|o| nonempty(String::from_utf8_lossy(&o.stdout).into_owned()))
        {
            return name;
        }
        if let Some(name) = std::env::var("HOSTNAME").ok().and_then(nonempty) {
            return name;
        }
    }
    let _ = nonempty;
    std::env::consts::OS.to_string()
}

/// The value after `"IOPlatformUUID" = ` in `ioreg` output. Pure — unit-tested.
#[cfg_attr(not(target_os = "macos"), allow(dead_code))]
pub fn ioreg_platform_uuid(out: &str) -> Option<&str> {
    out.lines()
        .find(|l| l.contains("\"IOPlatformUUID\""))
        .and_then(|l| l.split('=').nth(1))
        .map(|v| v.trim().trim_matches('"'))
}

/// The `MachineGuid` value in `reg query` output. Pure — unit-tested.
#[cfg_attr(not(target_os = "windows"), allow(dead_code))]
pub fn reg_machine_guid(out: &str) -> Option<&str> {
    out.lines()
        .find(|l| l.trim_start().starts_with("MachineGuid"))
        .and_then(|l| l.split_whitespace().last())
}

/// The OS's own id for this computer: one that a reinstall of the app doesn't
/// change. `None` when the OS won't say — the trial then rests on the account
/// and the install alone.
pub fn os_machine_id() -> Option<String> {
    #[cfg(target_os = "macos")]
    {
        let out = hidden_command("/usr/sbin/ioreg")
            .args(["-rd1", "-c", "IOPlatformExpertDevice"])
            .output()
            .ok()?;
        ioreg_platform_uuid(&String::from_utf8_lossy(&out.stdout)).map(str::to_owned)
    }
    #[cfg(target_os = "windows")]
    {
        let out = hidden_command("reg")
            .args([
                "query",
                r"HKLM\SOFTWARE\Microsoft\Cryptography",
                "/v",
                "MachineGuid",
            ])
            .output()
            .ok()?;
        reg_machine_guid(&String::from_utf8_lossy(&out.stdout)).map(str::to_owned)
    }
    #[cfg(not(any(target_os = "macos", target_os = "windows")))]
    {
        ["/etc/machine-id", "/var/lib/dbus/machine-id"]
            .iter()
            .find_map(|p| std::fs::read_to_string(p).ok())
    }
}

/**
 * Message catalogs. `en` is the source/fallback; every key any UI uses must
 * exist here. Other locales are `Partial` and filled incrementally — a missing
 * key falls back to `en` at runtime. Params are `{name}`-style placeholders.
 *
 * (A lightweight, type-safe runtime stands in for the Paraglide compiler; the catalog shape keeps a later migration
 * mechanical.)
 *
 * The non-launch locales live in their own files under ./locales so
 * each can be translated and reviewed independently; `Catalog` keeps them in
 * lockstep with the `en` source's keys.
 */
import { zhHans } from "./locales/zhHans";
import { ja } from "./locales/ja";
import { ko } from "./locales/ko";
import { hi } from "./locales/hi";
import { de } from "./locales/de";
import { fr } from "./locales/fr";

export type Locale =
  | "en"
  | "zh-Hant"
  | "zh-Hans"
  | "ja"
  | "ko"
  | "hi"
  | "de"
  | "fr";

/** Launch locales with their endonym (shown in the switcher). */
export const LOCALES: { code: Locale; name: string }[] = [
  { code: "en", name: "English" },
  { code: "zh-Hant", name: "繁體中文" },
  { code: "zh-Hans", name: "简体中文" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
  { code: "hi", name: "हिन्दी" },
  { code: "de", name: "Deutsch" },
  { code: "fr", name: "Français" },
];

export const en = {
  // common
  "common.cancel": "Cancel",
  "common.confirm": "Confirm",
  "common.ok": "OK",
  "common.create": "Create",
  "common.reset": "Reset",
  "common.dismiss": "Dismiss",
  // top bar
  "topbar.repoFallback": "Repository",
  "topbar.searchScope": "this project",
  "topbar.settings": "Settings",
  "topbar.account": "Account",
  "topbar.back": "Back to repositories",
  // search
  "search.placeholder": "Search commits, branches, tags…",
  "search.noResults": "No matches",
  // scope picker: which field the query is compared against. The `all` option
  // reuses `topbar.searchScope` ("this project") — same words, one string.
  "search.scope.commits": "Commits",
  "search.scope.message": "Message",
  "search.scope.author": "Author",
  "search.scope.hash": "Hash",
  "search.scope.time": "Time",
  "search.scope.branch": "Branch",
  "search.scope.tag": "Tag",
  "search.placeholder.commits": "Search commits…",
  "search.placeholder.message": "Search commit messages…",
  "search.placeholder.author": "Search by author name or email…",
  "search.placeholder.hash": "Search by commit hash…",
  "search.placeholder.time": "Search by date, e.g. 2026-08 or 2026-08-19…",
  "search.placeholder.branch": "Search branches…",
  "search.placeholder.tag": "Search tags…",
  // log anytime
  "logAnytime.enable": "Enable Log Anytime",
  "logAnytime.desc":
    "While ADGitter is open, save snapshots of your working tree to a separate branch at a set interval.",
  "logAnytime.branch": "Log branch",
  "logAnytime.interval": "Snapshot every",
  "logAnytime.minutes": "minutes",
  // log anytime — paid (Advance+)
  "logAnytime.paidSection": "Background & snapshot consolidation (Advance+)",
  "logAnytime.background": "Run in the background",
  "logAnytime.periodicSquash": "Periodic snapshot consolidation",
  "logAnytime.autoPush": "Auto-push",
  "logAnytime.backgroundAutoPush": "Auto-push when running in the background",
  "logAnytime.locked": "Requires the Advance plan",
  "logAnytime.compactNow": "Consolidate now",
  "logAnytime.compacting": "Consolidating…",
  "logAnytime.compactDone": "Snapshots consolidated.",
  "logAnytime.compactNoop": "Nothing to consolidate.",
  "logAnytime.compactFailed":
    "Couldn't consolidate snapshots. Try again later.",
  "logAnytime.noRepo": "Open a repository to configure Log Anytime.",
  // crash window
  "crash.title": "Something went wrong",
  "crash.body":
    "ADGitter hit an unexpected error. Your repository is not affected. Reload to continue.",
  "crash.reported": "A diagnostic report was sent.",
  "crash.reload": "Reload",
  "crash.dismiss": "Dismiss",
  // user menu
  "user.language": "Language",
  "user.upgrade": "Upgrade",
  "user.logout": "Log out",
  "user.replayTutorial": "Replay tutorial",
  "user.signIn": "Sign in",
  "user.signingIn": "Continue in browser…",
  "user.signedOut": "Not signed in",
  "user.signInUnavailable": "Sign-in unavailable",
  "user.planCurrent": "Current plan: {plan}",
  "user.planTrialDays": "Current plan: {plan} (trial · {n} days left)",
  "user.planTrialLastDay": "Current plan: {plan} (trial · last day)",
  // Top tier: nothing left to buy, so the account menu's button manages the
  // existing subscription instead of selling another one. The tooltip has to
  // say what it opens — an enabled button labelled only "Manage subscription"
  // gives no hint that it leaves the app for Polar's portal.
  "user.manageSubscription": "Manage subscription",
  "user.manageSubscriptionTitle":
    "Opens in your browser: cancel, change payment method or view invoices",
  // Shown when the portal has nothing to open: the account has no subscription
  // on record. Phrased as a finding, not a failure.
  "portal.noSubscription": "No subscription found for this account.",
  // welcome
  "welcome.greeting": "Welcome",
  "welcome.greetingName": "Welcome {name}",
  "welcome.newOpen": "New / Open",
  "welcome.removeRecent": "Remove from recents",
  // guided tutorial — overlay & coach card
  "tutorialUi.dialogLabel": "Interactive tutorial",
  "tutorialUi.progressLabel": "Step {index} of {total}",
  "tutorialUi.back": "Back",
  "tutorialUi.next": "Next",
  "tutorialUi.continue": "Continue",
  "tutorialUi.retry": "Retry",
  "tutorialUi.working": "Working…",
  "tutorialUi.blockedHint":
    "Only the highlighted area is available. Follow the steps in this card.",
  "tutorialUi.exit": "Exit tutorial",
  "tutorialUi.exitConfirmTitle": "Exit the tutorial?",
  "tutorialUi.exitConfirmBody":
    "The demo repository will be removed. You can replay the tutorial any time from the account menu.",
  "tutorialUi.exitKeep": "Keep going",
  "tutorialUi.exitConfirm": "Exit",
  // guided tutorial — welcome tour
  "welcomeTour.title": "Welcome to ADGitter",
  "welcomeTour.intro":
    "A Git client you drive with gestures. Here is what you can do:",
  "welcomeTour.graph.title": "A graph you can touch",
  "welcomeTour.graph.body":
    "See your history as a lane-by-lane map. Click, box-select and drag directly on it.",
  "welcomeTour.drag.title": "Drag to merge, rebase, cherry-pick",
  "welcomeTour.drag.body":
    "Drop a branch or commit onto another, then confirm.",
  "welcomeTour.undo.title": "One-click undo",
  "welcomeTour.undo.body":
    "Undo a merge, rebase or reset if you change your mind.",
  "welcomeTour.surgery.title": "History surgery",
  "welcomeTour.surgery.body":
    "Purge a file that should never have been committed, add a forgotten one, or fix an old commit message.",
  "welcomeTour.logAnytime.title": "Log Anytime",
  "welcomeTour.logAnytime.body":
    "Automatically snapshots your work so you can go back to any point.",
  "welcomeTour.themes.title": "Themes",
  "welcomeTour.themes.body":
    "Change the graph's colors and style in the theme store.",
  "welcomeTour.issues.title": "Issue tracker built in",
  "welcomeTour.issues.body":
    "Connect Jira, Asana, GitLab or GitHub, then branch from an issue and update it as you work.",
  "welcomeTour.next": "Next",
  "welcomeTour.back": "Back",
  "welcomeTour.pageLabel": "Page {page} of {total}",
  "welcomeTour.choiceTitle": "How would you like to start?",
  "welcomeTour.startTitle": "Start the interactive tutorial",
  "welcomeTour.startBody":
    "Practice each gesture on a demo repository. Your own projects are not affected.",
  "welcomeTour.directTitle": "Use ADGitter directly",
  "welcomeTour.directBody":
    "Skip the tutorial. You can replay it any time from the account menu.",
  // first-use guide
  "firstUse.title": "Getting started",
  "firstUse.pageLabel": "Page {page} of {total}",
  "firstUse.next": "Next",
  "firstUse.back": "Back",
  "firstUse.close": "Close",
  "firstUse.repo.title": "Start with a repository",
  "firstUse.repo.intro":
    "ADGitter works with Git repositories in local folders. Start from the Welcome screen.",
  "firstUse.repo.createTitle": "Create an empty repository",
  "firstUse.repo.createBody":
    "Click New / Open, choose a folder that isn't a Git repository yet, then click Create.",
  "firstUse.repo.openTitle": "Open an existing repository",
  "firstUse.repo.openBody":
    "Click New / Open and choose a folder that contains a Git repository, or click a recent project.",
  "firstUse.remote.title": "Connect a remote",
  "firstUse.remote.intro":
    "A remote repository on GitHub, GitLab, Bitbucket or Azure DevOps is where you back up and share your commits.",
  "firstUse.remote.cloneTitle": "Start from a remote",
  "firstUse.remote.cloneBody":
    "In New / Open, choose “Clone a remote repository”, paste its Git URL and pick a location. Add an access token if the repository is private.",
  "firstUse.remote.settingsTitle": "Add a remote to a local repository",
  "firstUse.remote.settingsBody":
    "Create an empty repository on your provider first. Then open Settings → General → Remote & authentication and enter its HTTPS URL and your access token.",
  "firstUse.remote.sshHint":
    "Prefer SSH? Leave the Remote URL empty and ADGitter connects with your SSH key.",
  "firstUse.tokens.title": "Personal access tokens",
  "firstUse.tokens.intro":
    "A personal access token (PAT) lets ADGitter push, pull and read issues without your password. Create one on the provider's website, then paste it into ADGitter.",
  "firstUse.tokens.where":
    "Git tokens go in Settings → General → Access token. Issue tracker tokens go in Settings → Issue Panel.",
  "firstUse.tokens.safety":
    "Treat a token like a password: give it only the access it needs, set an expiry date and never share or commit it.",
  "firstUse.tokens.tabGit": "Git providers",
  "firstUse.tokens.tabIssues": "Issue trackers",
  "firstUse.tokens.openPage": "Open token page",
  "firstUse.tokens.scopes": "Required access",
  "firstUse.tokens.steps": "How to create one",
  "firstUse.git.github.scopes":
    "Classic token: the repo scope. Fine-grained token: Repository permissions → Contents: Read and write.",
  "firstUse.git.github.steps":
    "Open Settings → Developer settings → Personal access tokens.\nChoose Generate new token.\nSet the access above, generate it and copy the token. GitHub shows it only once.",
  "firstUse.git.gitlab.scopes":
    "The read_repository and write_repository scopes (or api).",
  "firstUse.git.gitlab.steps":
    "Open User settings → Access tokens and choose Add new token.\nName it, set an expiry date and tick the scopes above.\nCreate the token and copy it.",
  "firstUse.git.bitbucket.scopes":
    "A Repository Access Token with Repositories: Write (Read is included). App passwords no longer work.",
  "firstUse.git.bitbucket.steps":
    "Open your repository, then Repository settings → Security → Access tokens.\nChoose Create Repository Access Token and give it a name.\nTick Repositories: Write (Read is included), create it and copy the token.",
  "firstUse.git.azure.scopes": "Code: Read & write.",
  "firstUse.git.azure.steps":
    "Open User settings → Personal access tokens and choose New Token.\nPick your organization and an expiry date, then Custom defined scopes.\nTick Code: Read & write, create the token and copy it.",
  "firstUse.issue.jira.scopes":
    "An Atlassian API token (nothing to tick). Your account needs permission to edit issues in the project. Use it together with your Atlassian email.",
  "firstUse.issue.jira.steps":
    "Open the Atlassian API tokens page and choose Create API token.\nGive it a label and an expiry date.\nCreate it and copy the token.",
  "firstUse.issue.asana.scopes":
    "A personal access token, which has the same access as your Asana account (nothing to tick).",
  "firstUse.issue.asana.steps":
    "Open My apps in the Asana developer console.\nChoose Create new token and name it.\nCopy the token.",
  "firstUse.issue.gitlab.scopes": "The api scope.",
  "firstUse.issue.gitlab.steps":
    "Open User settings → Access tokens and choose Add new token.\nName it, set an expiry date and tick api.\nCreate the token and copy it.",
  "firstUse.issue.github.scopes":
    "Fine-grained token: Repository permissions → Issues: Read and write. A classic token needs the repo scope instead.",
  "firstUse.issue.github.steps":
    "Open Settings → Developer settings → Fine-grained tokens and choose Generate new token.\nSelect the repositories and set Issues: Read and write.\nGenerate it and copy the token.",
  "firstUse.done.title": "You are all set",
  "firstUse.done.body": "Open or create a repository to get started.",
  "window.lockedUpsell":
    "Multiple windows require a paid plan. Upgrade in Settings → Plan.",
  // toolbar
  "toolbar.branches": "Branches & tags",
  "toolbar.files": "Changed files",
  "toolbar.push": "Push",
  "toolbar.pushOptions": "More push options",
  "toolbar.forcePush": "Force push",
  "toolbar.pull": "Pull",
  "toolbar.undo": "Undo",
  "toolbar.undoBlockedExternal":
    "Undo is unavailable because this repository was changed outside ADGitter. It becomes available again after your next change here.",
  "toolbar.logAnytime": "Log Anytime",
  "toolbar.logAnytimeProjects": "Projects running in the background",
  "toolbar.logAnytimeRunning": "Running in the background",
  "toolbar.logAnytimeEmpty": "No projects are running in the background",
  "toolbar.logAnytimeLastSnapshot": "Last snapshot {time}",
  "toolbar.logAnytimeNoSnapshot": "No snapshot yet",
  "toolbar.logAnytimeError": "Error: {error}",
  // status bar
  "status.ahead": "Ahead",
  "status.behind": "Behind",
  "status.signedOut": "Not signed in",
  "status.configUnreadable": "Can't read repository settings",
  "status.configUnreadableHint":
    "Couldn't read adgitter.config.json, so default settings are in use. The original file was backed up to {file}.",
  "status.configUnsavableHint":
    "Couldn't read or back up adgitter.config.json. Settings changes won't be saved until you fix or move this file.",
  // time axis
  "time.today": "Today",
  "time.yesterday": "Yesterday",
  // empty states
  "empty.openRepo": "Open a repository",
  "empty.openHint": "Choose a local Git repository to get started.",
  "empty.firstBranch": "Create your first branch",
  // open-or-create dialog
  // clone dialog
  "clone.gitUrl": "Remote URL",
  "clone.pat": "Personal access token (PAT)",
  "clone.patHint":
    "Required for private HTTPS repositories. Leave empty for public repositories or SSH URLs.",
  "clone.cloning": "Cloning…",
  "clone.recursive": "Clone recursively",
  "clone.patToggle": "Personal access token (optional)",
  "welcome.cloneRemote": "Clone from remote",
  // onboarding confirms
  "confirm.createRepo": "This folder isn't a Git repository. Create one here?",
  // common (extra)
  "common.close": "Close",
  // files panel
  "files.title": "Changes",
  "files.conflicted": "Conflicted",
  "files.staged": "Staged",
  "files.changed": "Changed",
  "files.untracked": "Untracked",
  "files.ignored": "Ignored",
  "files.loading": "Loading…",
  "files.clean": "No changes in the working tree.",
  "files.stage": "Stage",
  "files.unstage": "Unstage",
  "files.discard": "Discard changes",
  "files.openFile": "Open in default editor",
  "commit.message": "Commit message",
  "commit.usingAccountEmail":
    "No Git user.email is set. This commit will use {email} as the author.",
  "commit.usingAccountEmailHow":
    "To use a different email, set it in Settings → General → Git identity.",
  "commit.title": "New commit",
  "commit.create": "Commit {n}",
  "commit.creating": "Committing…",
  // commit bar (Files panel footer) — the inline variant of the dialog above
  "commit.commitStaged": "Commit {count} staged",
  "commit.nothingStaged": "Nothing staged",
  // commit details
  "commitDetails.filter": "Filter",
  "commitDetails.loading": "Loading changes…",
  "commitDetails.noChanges": "No file changes.",
  "commitDetails.history": "File history",
  "commitDetails.historyEmpty": "No history for this file.",
  "commitDetails.editMessage": "Edit commit message",
  "commitDetails.save": "Save",
  "commitDetails.copyBranch": "Copy branch name ({branch})",
  "commitDetails.copyHash": "Copy full commit hash ({sha})",
  "commitDetails.copied": "Copied",
  "commitDetails.viewDiff": "View diff",
  "commitDetails.purgeFile": "Remove file from history",
  "commitDetails.linkedIssue": "Open linked issue",
  "commitDetails.addFile": "Add file",
  "commitDetails.addFilePickerTitle": "Choose a file from the working tree",
  "commitDetails.addFileEmpty": "No changed files in the working tree.",
  // diff viewer
  "diff.loading": "Loading diff…",
  "diff.none": "No diff.",
  "diff.noChanges": "No changes.",
  "diff.binary": "Binary file — no text diff.",
  // branch edit
  "branchEdit.name": "Branch name",
  "branchEdit.color": "Color",
  "branchEdit.upstream": "Upstream",
  "branchEdit.upstreamNone": "(none)",
  // branches panel row actions
  "branchesPanel.addTag": "Add tag here",
  "branchesPanel.addTagPlaceholder": "Tag name",
  "branchesPanel.edit": "Edit",
  "branchesPanel.fork": "Fork here",
  "branchesPanel.forkPlaceholder": "New branch name",
  "branchesPanel.goToIssue": "Go to linked issue",
  "branchesPanel.noUpstream": "No upstream",
  // confirm-rewrite
  "confirmRewrite.note": "This can be undone afterwards.",
  "confirmRewrite.messagePlaceholder": "New commit message",
  "confirmRewrite.chooseBranch": "Which branch is the target?",
  "confirmRewrite.chooseSourceBranch": "Which branch is the source?",
  "confirmRewrite.chooseResetTarget": "Reset to which branch or commit?",
  // general settings panel
  "general.autoPull": "Auto-pull",
  "general.off": "Off",
  "general.warning": "Warn",
  "general.beforeCreateBranch": "Before creating a branch",
  "general.beforePush": "Before pushing",
  "general.beforeCommit": "Before committing",
  "general.notify": "Notify",
  "general.always": "Always",
  "general.autoPullSeconds": "Countdown",
  "general.seconds": "seconds",
  "autoPull.title": "{before}: pull from the remote?",
  "autoPull.body":
    "“Not now” continues without pulling. “Cancel” stops the operation.",
  "autoPull.skipped": "Continuing without pulling.",
  "autoPull.cancelled": "Operation cancelled.",
  "autoPull.failed":
    "{before}: Pull failed, so the operation was not run. {reason}",
  "autoPull.conflicted":
    "{before}: Pull hit conflicts, so the operation was not run. Resolve the conflicts, then try again.",
  "autoPull.pending": "Answer the open auto-pull prompt first.",
  "general.unstaged": "Unstaged files",
  "general.undoRedo": "Undo history",
  "general.times": "steps",
  "general.git": "Git",
  "general.dryRun": "Dry run",
  "general.gitIdentity": "Git identity",
  "general.gitName": "Git name",
  "general.gitEmail": "Git email",
  "general.useProjectEmail": "Use repository identity",
  "general.gitEmailHintGlobal": "Applies to all repositories (~/.gitconfig)",
  "general.gitEmailHintProject":
    "This repository only (.git/config). Overrides the global identity.",
  "general.useAccountIdentity": "Use signed-in account identity",
  "general.accountIdentityHint":
    "This repository only (.git/config). Uses your account's name and email.",
  "general.accountIdentityNoAccount": "Sign in to use your account identity",
  "general.identityFallbackHint":
    "No name or email set. The default will be used.",
  "general.hideGhosts": "Hide unreferenced commits",
  "general.hideGhostsHint":
    "Old commits kept only for undo after a history rewrite",
  "general.remoteHeading": "Remote & authentication",
  "general.remoteUrl": "Remote URL",
  "general.accessToken": "Access token",
  "general.authHint":
    "Used for fetch, pull and push over HTTPS. Passwords are not supported.",
  "general.openTokenPage": "Where do I get a token?",
  "general.remoteNoRepo":
    "Open a repository to configure its remote URL and access token.",
  "general.remoteOverrideHint":
    "Current remote: {url}. Enter a URL to use it with your token instead, or leave empty to keep the current remote and connect with your SSH key.",
  // resizable dock panels
  "panel.resize": "Drag to resize panel",
  // remote-auth gating
  "remote.notHttps":
    "Access tokens only work with HTTPS remotes, so push, pull and creating merge requests or issues are disabled. Change the remote to an HTTPS URL, or clear the token to use SSH.",
  // personalize panel
  "personalize.graphTheme": "Graph theme",
  "personalize.textSize": "Text size",
  "personalize.small": "Small",
  "personalize.medium": "Medium",
  "personalize.large": "Large",
  "personalize.animations": "Animation feedback",
  "personalize.animationsHint":
    "Animate new commit circles flying out of their source when you commit, merge, rebase or cherry-pick.",
  "personalize.preview": "Preview",
  "personalize.apply": "Apply",
  "personalize.inUse": "In use",
  "personalize.font": "Font",
  "personalize.fontSystem": "System",
  "personalize.fontSans": "Sans-serif",
  "personalize.fontMono": "Monospace",
  "personalize.buy": "Buy",
  "personalize.owned": "Owned",
  "personalize.author": "Author",
  "personalize.refreshPurchase": "Refresh purchases",
  // built-in graph-theme descriptions (lib/graphTheme.ts `descriptionKey`).
  // Store themes carry their own per-locale `descriptions` in the theme manifest
  // instead (see `graphThemeDescription`); no paid-theme text lives here.
  "graphTheme.default.description":
    "The built-in metro graph — clean rails and solid nodes.",
  "graphTheme.midnight.description":
    "A dark navy canvas with soft, bright lanes — easy on the eyes at night.",
  // shortcut panel
  "shortcut.pressKeys": "Press keys…",
  "shortcut.conflict": "Some shortcuts conflict. Change them before saving.",
  "shortcut.restoreDefaults": "Restore defaults",
  // shortcut action names (lib/keymap.ts `labelKey`; the ids are persisted
  // settings keys and must never change, only these labels are localized)
  "shortcut.action.switchHandTool": "Switch to hand tool",
  "shortcut.action.pull": "Pull",
  "shortcut.action.push": "Push",
  "shortcut.action.newBranch": "New branch",
  "shortcut.action.newTag": "New tag",
  "shortcut.action.showBranchPanel": "Show branch panel",
  "shortcut.action.showTagPanel": "Show tag panel",
  "shortcut.action.showSettingPanel": "Show settings",
  // commit context menu
  "menu.cherryPickOnto": "Cherry-pick onto {branch}",
  "menu.revert": "Revert this commit",
  "menu.reword": "Reword message…",
  "menu.squash": "Squash into one commit…",
  "menu.resetMixed": "Reset branch here (mixed)",
  "menu.resetHard": "Reset branch here (hard)",
  "menu.drop": "Drop this commit",
  // branch context menu
  "menu.checkout": "Check out",
  "menu.mergeIntoParent": "Merge {branch} into…",
  "menu.rebaseOntoParent": "Rebase onto {branch}…",
  "menu.branchCurrent": "{branch} (current)",
  "menu.checkoutTag": "Tag {tag}",
  "menu.checkoutDetached": "This commit ({short}, detached)",
  "menu.createBranchHere": "Create branch here…",
  "menu.createBranchFrom": "Create branch from {branch}…",
  "menu.branchProps": "Properties…",
  "menu.checkoutRemote": "Check out…",
  // create-branch dialog
  "createBranch.title": "Create branch",
  "createBranch.from": "From",
  "createBranch.name": "Branch name",
  "createBranch.placeholder": "feature/my-branch",
  // checkout-remote-branch dialog
  "remoteAdopt.title": "Track this remote branch?",
  "remoteAdopt.body":
    "Local branch {branch} has no upstream. Set it to track {remote} and check it out?",
  "remoteAdopt.confirm": "Set upstream & check out",
  "remotePull.title": "Pull to sync?",
  "remotePull.body":
    "{branch} is {behind} commit(s) behind {remote}. Pull now?",
  "remotePull.confirm": "Pull",
  "remotePull.skip": "Not now",
  "notice.remoteInSync": "Checked out {branch}. It's up to date with {remote}.",
  "notice.remoteLocalAhead":
    "Checked out {branch}. It's {ahead} commit(s) ahead of {remote}.",
  "notice.remoteDiverged":
    "Checked out {branch}. It has diverged from {remote} ({ahead} ahead, {behind} behind). Pull manually to merge them.",
  "notice.remoteUpstreamSet":
    "{branch} now tracks {remote}, and is checked out.",
  "notice.remotePullSkipped":
    "Not pulled — {branch} is still {behind} commit(s) behind {remote}.",
  "remoteCheckout.title": "Check out remote branch",
  "remoteCheckout.body":
    "{name} is a remote branch. Create a local branch to work on it?",
  "remoteCheckout.localName": "Local branch name",
  "remoteCheckout.create": "Create & check out",
  "remoteCheckout.detached": "Check out detached",
  // drag-HEAD checkout branch-chooser dialog
  "checkoutChoice.title": "Choose a branch to check out",
  "checkoutChoice.body": "Several local branches point to this commit.",
  // history-op confirm dialogs
  "op.revert.title": "Revert commit",
  "op.revert.body": "Create a new commit that undoes “{subject}”.",
  "op.revert.confirm": "Revert",
  "op.cherryPick.titleOne": "Cherry-pick commit",
  "op.cherryPick.titleMany": "Cherry-pick commits",
  "op.cherryPick.body": "Apply {what} onto {branch}.",
  "op.cherryPick.whatOne": "“{subject}”",
  "op.cherryPick.whatMany": "{n} commits",
  "op.cherryPick.confirm": "Cherry-pick",
  "op.reset.title": "Reset ({mode})",
  "op.reset.body": "Move {branch} to {short}. {effect}",
  "op.reset.effectHard": "Working-tree changes will be discarded.",
  "op.reset.effectSoft": "Changes are kept and stay staged.",
  "op.reset.effectKeep": "Changes are kept in the working tree.",
  "op.reset.confirm": "Reset",
  // graph drag tooltip (HEAD-crown reset gesture)
  "graph.resetTip.mixed": "Reset --mixed · keep changes, unstaged",
  "graph.resetTip.hard": "Reset --hard · discard all changes",
  "graph.resetTip.soft": "Reset --soft · keep changes staged",
  // graph drag tooltip (Shift-drag a commit selection onto a commit)
  "graph.rebaseTip": "Rebase {branch} onto {short}",
  "graph.cherryPickTip": "Cherry-pick {n} commits onto a new branch at {short}",
  "graph.backToTop": "Back to top",
  "op.drop.title": "Drop commit",
  "op.drop.body":
    "Remove “{subject}” from history. Later commits will be rewritten.",
  "op.drop.confirm": "Drop",
  "op.reword.title": "Reword commit",
  "op.reword.body": "Edit the message below. Later commits will be rewritten.",
  "op.reword.confirm": "Save message",
  "op.squash.title": "Squash commits",
  "op.squash.body":
    "Combine {n} commits into one using the message below. Later commits will be rewritten.",
  "op.squash.confirm": "Squash",
  "op.purgeFile.title": "Remove file from history",
  "op.purgeFile.body":
    "Remove “{path}” from “{subject}” and every later commit on this branch. All of these commits will be rewritten.",
  "op.purgeFile.confirm": "Remove file",
  "op.addFile.title": "Add file to commit",
  "op.addFile.body":
    "Add “{path}” to “{subject}” and every later commit on this branch. All of these commits will be rewritten.",
  "op.addFile.confirm": "Add file",
  "op.merge.title": "Merge branch",
  "op.merge.body": "Merge {source} into {branch} (fast-forward when possible).",
  "op.merge.confirm": "Merge",
  "op.mergeBranches.body":
    "Merge {source} into {target} (fast-forward when possible).",
  "op.mergeBranches.bodyCheckout":
    "Check out {target}, then merge {source} into it (fast-forward when possible).",
  "op.rebase.title": "Rebase branch",
  "op.rebase.body":
    "Replay {branch}’s commits onto {onto}. This rewrites those commits.",
  "op.rebase.confirm": "Rebase",
  "op.rebaseBranch.body":
    "Replay {branch}’s commits onto {onto}. This rewrites those commits.",
  "op.rebaseBranch.bodyCheckout":
    "Replay {branch}’s commits onto {onto}. Your current branch and working tree stay as they are. This rewrites those commits.",
  "op.cherryPickNewBranch.title": "Cherry-pick onto new branch",
  "op.cherryPickNewBranch.bodyOne":
    "Create a new branch at {short} and cherry-pick 1 commit onto it.",
  "op.cherryPickNewBranch.bodyMany":
    "Create a new branch at {short} and cherry-pick {n} commits onto it.",
  "op.cherryPickNewBranch.confirm": "Cherry-pick",
  "op.removeBranch.title": "Remove branch",
  "op.removeBranch.body":
    "Delete branch “{name}”. Commits that exist only on this branch will become unreachable.",
  "op.removeBranch.confirm": "Remove branch",
  "op.forcePush.title": "Force push",
  "op.forcePush.body":
    "Overwrite the remote branch with your local history. Commits on the remote that you don't have locally will be lost.",
  "op.forcePush.confirm": "Force push",
  // conflict resolution (resolve mode)
  "resolve.banner":
    "Conflict while applying {short} ({op} on {branch}). Resolve and stage each conflicted file, then click Continue.",
  "resolve.continue": "Continue",
  "resolve.abort": "Abort",
  "resolve.stageAllFirst": "Stage every conflicted file to continue.",
  "resolve.abortConfirm.title": "Abort the paused operation?",
  "resolve.abortConfirm.body":
    "Everything returns to how it was before the operation. Your conflict resolutions will be discarded.",
  "resolve.abortConfirm.confirm": "Abort",
  "resolve.bannerExternal":
    "A {op} started outside ADGitter is in progress ({short} on {branch}) — finish it, then continue, or abort.",
  "resolve.stashedNote":
    "Your uncommitted changes were auto-stashed and will be restored when you continue or abort.",
  "resolve.forceDiscard": "Force discard paused state",
  "resolve.forceDiscardConfirm.title": "Force discard the paused state?",
  "resolve.forceDiscardConfirm.body":
    "Force discarding returns everything to the state before the operation started, including your uncommitted changes. Edits you made while resolving will be lost. Use it only if Abort keeps failing.",
  "resolve.forceDiscardConfirm.confirm": "Force discard",
  "resolve.stashHint":
    "Your changes are saved in the stash ({oid}). Run `git stash pop` to restore them.",
  "resolve.finishedWarning": "The {op} finished, but: {message}",
  "notice.pauseDiscarded": "Paused state discarded.",
  "notice.forceAborted":
    "Returned to the state before the {op} on {branch}; your uncommitted changes were restored.",
  "resolve.forceDiscardWarning":
    "Force discard finished with problems: {warnings}",
  "branch.head": "HEAD",
  "notice.undid": "Undid {op}",
  "notice.nothingToUndo": "Nothing to undo",
  "notice.pulled": "Pulled from upstream",
  "notice.pushed": "Pushed to upstream",
  "notice.forcePushed": "Force-pushed to upstream",
  "notice.dryRunPush": "Dry run — push skipped",
  "notice.dryRunPull": "Dry run — pull skipped",
  "notice.commitInFiles":
    "Stage and commit your changes in the Changed files panel.",
  "notice.reset": "Reset ({mode}) to {short}.",
  "notice.purged": "Removed {path} from history.",
  "notice.addedFile": "Added {path} to history.",
  "notice.squashed": "Squashed {n} commits into one.",
  "notice.resolved": "Conflicts resolved — {op} completed.",
  "notice.opAborted": "Operation aborted — previous state restored.",
  "notice.remapSkipped":
    "History rewritten. These branches conflict and were not rebased: {branches}. Rebase them manually.",
  "notice.branchCreated": "Created branch {name}.",
  "notice.detachedAt": "Checked out {short} (detached HEAD).",
  "notice.openFailed": "Couldn't open {name}. Remove it from recents?",
  "notice.remoteCheckedOut":
    "Created and checked out {branch}, tracking the remote.",
  "notice.detachedCheckedOut": "Checked out {name} (detached HEAD).",
  // settings nav
  "settings.general": "General",
  "settings.shortcut": "Shortcuts",
  "settings.issuePanel": "Issue Panel",
  "settings.account": "Account",
  "settings.personalize": "Personalize",
  "settings.themes": "Themes",
  "settings.plan": "Plan",
  "settings.logAnytime": "Log Anytime",
  "settings.devices": "Devices",
  "settings.scopeRepo": "Stored in this repository",
  "settings.scopeGlobalFallback": "No repository open — editing app defaults",
  // theme store
  "themeStore.lede": "Buy a theme once — it's yours to keep, on any plan.",
  "themeStore.refresh": "Refresh purchases",
  "themeStore.apply": "Apply",
  "themeStore.applied": "Applied",
  "themeStore.buy": "Buy ${price}",
  // A theme the store can show but this deployment can't sell (no Polar
  // product mapped for it). Said up front, on a disabled button, rather than
  // as an error after the user has decided to buy.
  "themeStore.notForSale": "Not on sale yet",
  "themeStore.notForSale.hint":
    "This theme isn't available for purchase yet. Check back later.",
  // Remote theme delivery. Applying an owned theme can need a download,
  // and each way that can fail needs its own sentence — "you're offline" and
  // "you don't own this" call for different actions from the user. In every
  // case the theme in use is left untouched.
  "themeStore.downloading": "Downloading…",
  "themeStore.update": "Update",
  "themeStore.updating": "Updating…",
  "themeStore.updateAvailable": "Update available",
  "themeStore.error.offline":
    "Couldn't download this theme. Check your connection and try again.",
  "themeStore.error.signIn": "Sign in to download this theme.",
  "themeStore.error.notOwned":
    "You haven't purchased this theme. If you already have, click Refresh purchases.",
  "themeStore.error.notFound": "This theme is no longer available.",
  "themeStore.error.rejected":
    "This theme failed a safety check and wasn't installed.",
  // lazy sign-in checkout — shared by the plan panel
  // and the theme store, so both explain the same outcome the same way.
  "checkout.signingIn": "Waiting for sign-in…",
  "checkout.signInCancelled": "Sign-in was cancelled — nothing was purchased.",
  "checkout.signInTimedOut": "Sign-in timed out — nothing was purchased.",
  // Distinct from `signInCancelled`: the user came back, the sign-in itself was
  // refused (offline, rejected session, invalid license).
  "checkout.signInFailed":
    "Sign-in couldn't be completed — nothing was purchased.",
  "checkout.signInUnavailable":
    "Sign-in isn't available right now. Try again later.",
  "checkout.unavailable":
    "Checkout isn't available right now. Try again later.",
  // post-payment return trip (`adgitter://checkout-complete`). The payment
  // confirmation webhook can land after the browser sends the user back, so
  // "pending" has to be honest: still processing, nothing lost.
  "checkoutReturn.processing": "Finishing your purchase…",
  "checkoutReturn.unlockedTheme":
    "Purchase complete. Your theme is ready to apply.",
  "checkoutReturn.unlocked":
    "Purchase complete — your account has been updated.",
  "checkoutReturn.pending":
    "Payment is still being confirmed. Your purchase unlocks once it's confirmed. Click Check again in a few minutes.",
  "checkoutReturn.signInNeeded": "Sign in to finish unlocking your purchase.",
  "checkoutReturn.checkAgain": "Check again",
  // account panel
  "account.signedOut":
    "Sign in to manage your account and unlock paid features.",
  "account.signIn": "Sign in",
  "account.signingIn": "Signing in…",
  "account.cancelSignIn": "Cancel",
  "account.signingInHint":
    "Finish signing in in your browser. You'll return here automatically.",
  "account.signOut": "Sign out",
  // Sign-out consequence warning (2026-08-18 decision, copy shortened
  // 2026-09-21). Signing out destroys this device's licence, so the user is
  // told what goes and how it comes back *before* they confirm. Plain and
  // factual on purpose: no apology (nothing went wrong) and no scare wording
  // (this is a normal, reversible action) — just what happens, and what it
  // takes to undo.
  "account.signOutConfirm.title": "Sign out on this device?",
  "account.signOutConfirm.body":
    "Paid features and purchased themes will be unavailable on this device until you sign in again.",
  // The offline variant leads with the part that is actually different: the way
  // back is unavailable *right now*. Same facts, sharper ordering.
  "account.signOutConfirm.bodyOffline":
    "You're offline. Paid features and purchased themes will be unavailable on this device, and you can't sign in again until you're back online.",
  "account.signOutIncomplete":
    "You're signed out, but the license on this device couldn't be removed. Restart ADGitter to finish signing out.",
  "account.name": "Name",
  "account.email": "Email",
  // Shown only when the signed-in profile actually has a username (Clerk
  // profile from the sign-in bridge) — never as a permanent dash row.
  "account.username": "Username",
  "account.manageHint": "Opens in your browser.",
  "account.emailCommitDefault":
    "Used as the commit author email only when Git user.email isn't set.",
  "account.manageAccount": "Manage account",
  "account.password": "Password & security",
  "account.mfa": "Two-factor auth",
  "account.comingSoon": "Coming soon",
  // Tooltip on the always-visible "Two-factor auth" button, shown only once
  // the capability probe has returned and confirmed this instance has no
  // second factor set up yet (see AccountPanel's `manageItems`).
  "account.mfaNotConfigured": "Two-factor authentication isn't available yet.",
  "account.organization": "Organization",
  "account.payment": "Payment methods",
  // plan panel
  "plan.currentBadge": "Current",
  "plan.upgrade": "Upgrade",
  "plan.refresh": "Refresh plan",
  "adGate.title": "The free version is ad-supported",
  "adGate.body":
    "The free version shows one ad at the bottom of the window. Ads help fund ADGitter's development. Choose a paid plan to remove ads.",
  "adGate.data":
    "Ads are provided by Carbon Ads, which receives your IP address and browser details when an ad is shown.",
  "adGate.privacy": "Privacy Policy",
  "adGate.accept": "Accept ads and continue for free",
  "adGate.buy": "Switch to a paid plan",
  "adGate.signIn": "Already paid? Sign in",
  "adGate.decline": "Don't accept ads",
  "ad.label": "Advertisement",
  "ad.fallback":
    "This ad space keeps ADGitter's free version going. Switch to a paid plan to remove it.",
  "ad.remove": "Remove ads",
  "ad.house.support.title": "Enjoying ADGitter?",
  "ad.house.support.body":
    "A paid plan removes this banner and helps us keep improving the app.",
  "ad.house.plans": "See plans",
  "ad.house.themes.title": "Give your graph a new look",
  "ad.house.themes.body":
    "Change the graph's theme in Settings. The built-in themes are free.",
  "ad.house.themes.cta": "Choose a theme",
  "crashConsent.label": "Error reports",
  "crashConsent.message":
    "Send crash and error reports to help us fix problems? Reports are sent via Sentry with emails and file paths removed, and never include your code. You can change this in Settings → Privacy.",
  "crashConsent.allow": "Allow",
  "crashConsent.deny": "No thanks",
  "settings.privacy": "Privacy",
  "privacy.crashReports": "Send crash and error reports (Sentry)",
  "privacy.crashReportsHint":
    "Emails and file paths are removed first; no code or diffs are included.",
  "privacy.ads": "Free-version ads (Carbon Ads)",
  "privacy.adsPaid": "Paid plans show no ads and load no ad code.",
  "privacy.adsWithdrawPay":
    "You've accepted ads. If you withdraw consent, you'll need to accept ads again or choose a paid plan to keep using ADGitter.",
  "privacy.adsWithdrawFree":
    "You've accepted ads. If you withdraw, ads stop showing.",
  "privacy.adsNotGiven": "You haven't accepted ads, so none are loaded.",
  "privacy.adsWithdraw": "Withdraw consent",
  "trial.offer": "Try {plan} free for {days} days",
  "trial.note":
    "No card required. When the trial ends, you return to Free. One trial per computer and account.",
  "trial.start": "Start free trial",
  "trial.starting": "Starting…",
  "trial.active": "{plan} trial — ends on {date}.",
  "trial.ended": "Your {plan} trial ended on {date}.",
  "trial.used": "This computer or account has already used its free trial.",
  "trial.failed": "Couldn't start the trial. Try again later.",
  "trial.badge": "Trial",
  "trial.buy": "Buy {plan}",
  "trial.activeDays": "{plan} trial — {n} days left (ends on {date}).",
  "trial.activeLastDay": "{plan} trial — last day (ends on {date}).",
  "trial.expiring": "Your {plan} trial ends in {n} days.",
  "trial.expiringLastDay": "Your {plan} trial ends within 24 hours.",
  "trial.endedNotice": "Your {plan} trial has ended — you're back on Free.",
  "plan.feature": "Feature",
  "plan.free": "Free",
  "plan.basic": "Basic",
  "plan.advance": "Advance",
  "plan.enterprise": "Enterprise",
  "plan.team": "Team",
  "plan.interval.label": "Billing period",
  "plan.interval.month": "Monthly",
  "plan.interval.year": "Yearly — save 1 month",
  "plan.feat.noAd": "Remove ads",
  "plan.feat.applyTheme": "Apply custom theme",
  "plan.feat.logBackground":
    "Log Anytime in the background + periodic snapshot consolidation",
  "plan.feat.tickets": "Priority support tickets",
  "plan.feat.multiWindow": "Multiple windows",
  "plan.feat.seats": "Team seats",
  "plan.feat.devices": "Concurrent devices",
  "plan.seatsAddOn": "{seats} (add-ons available)",
  "plan.moreSeats": "Need more than 20 seats? Contact us by phone.",
  "deviceSeat.limitTitle": "Device limit reached",
  "deviceSeat.limitBody":
    "This account is at its device limit. OK signs out its oldest device and uses this one instead; Cancel leaves this device signed out.",
  "deviceSeat.signedOut":
    "This device was signed out because your account is now in use on another device. Sign in again to keep using it here.",
  // devices panel
  "devices.usage": "{used} of {max} devices",
  "devices.thisDevice": "This device",
  "devices.remove": "Remove",
  "devices.lastSeen": "Last seen {when}",
  "devices.neverSeen": "Never seen",
  "devices.empty": "No devices yet. Sign in to sync this device.",
  // webhooks & integrations
  "webhook.provider.slack": "Slack",
  "webhook.provider.jira": "Jira",
  "webhook.provider.github": "GitHub",
  "webhook.provider.gitlab": "GitLab",
  "webhook.scope.send_notification": "Send notification",
  "webhook.scope.commit": "Commit",
  "webhook.scope.leave_comment": "Leave comment",
  "webhook.scope.create_branch": "Create branch",
  "webhook.scope.rename_branch": "Rename branch",
  "webhook.scope.delete_branch": "Delete branch",
  // external issue-provider binding
  "issueProvider.description":
    "Connect an issue tracker to this repository. Changes you make in the Issues panel sync back to it.",
  "issueProvider.noRepo": "Open a repository to connect an issue tracker.",
  "issueProvider.providerLabel": "Provider",
  "issueProvider.deploymentLabel": "Deployment",
  "issueProvider.deployment.cloud": "Cloud",
  "issueProvider.deployment.selfHosted": "Self-hosted",
  "issueProvider.hostUrlLabel": "Host URL",
  "issueProvider.hostUrlPlaceholder": "https://…",
  "issueProvider.usernameLabel": "Email",
  "issueProvider.usernamePlaceholder": "you@example.com",
  "issueProvider.tokenLabel": "Access token",
  "issueProvider.tokenPlaceholder": "Paste a personal access token",
  "issueProvider.scopeHint.github":
    'Use a fine-grained token with the "Issues: Read and write" permission.',
  "issueProvider.scopeHint.gitlab":
    'Use a token with the "api" scope (or "read_api" for read-only).',
  "issueProvider.scopeHint.jira":
    'The token\'s account needs "Edit issues" permission on the target project.',
  "issueProvider.scopeHint.asana":
    "A personal access token inherits your Asana account's permissions.",
  "issueProvider.openTokenPage": "Where do I get a token?",
  "issueProvider.scopeLabel": "Scope",
  "issueProvider.scopePlaceholder": "Select a repository / project…",
  "issueProvider.loadingContainers": "Loading available projects…",
  "issueProvider.connect": "Connect",
  "issueProvider.connecting": "Connecting…",
  "issueProvider.disconnect": "Disconnect",
  "issueProvider.invalidToken":
    "Invalid access token. Check the token and its permissions.",
  // ConnectionError detail lines (lib/issues/connection.ts `messageKey`)
  "issueProvider.errHostRequired": "Host URL is required for this provider.",
  "issueProvider.errEmailRequired": "Email is required for Jira Cloud.",
  "issueProvider.errVerifyFailed": "Couldn't verify the access token.",
  "issueProvider.switchHint":
    "Connecting replaces the tracker currently connected to this repository.",
  "issueProvider.boundTo": "Connected to {provider}",
  "issueProvider.state.disconnected": "Disconnected",
  "issueProvider.state.connected": "Connected",
  "issueProvider.state.error": "Error",
  "issueProvider.provider.jira": "Jira",
  "issueProvider.provider.asana": "Asana",
  "issueProvider.provider.gitlab": "GitLab",
  "issueProvider.provider.github": "GitHub",
  // Saved-credential state. The token itself is NEVER rendered — only this
  // masked tail — so the user can tell they have set one without the secret
  // going back into the DOM.
  "issueProvider.credentialSaved": "Access token saved {masked}",
  "issueProvider.credentialSavedHint": "Stored in your system keychain.",
  "issueProvider.replaceToken": "Replace",
  "issueProvider.cancelReplace": "Keep the saved token",
  "issueProvider.reconnecting": "Reconnecting with the saved token…",
  "issueProvider.errCredentialRejected":
    "The saved token was rejected. It may have expired or been revoked. Click Replace and paste a new one.",
  "issueProvider.errReconnectOffline":
    "Couldn't reach the provider. Your saved token is kept. Try again when you're online.",
  "issueProvider.errTokenNotSaved":
    "Connected, but the token couldn't be saved to your system keychain. You'll need to enter it again next time.",
  "issueProvider.scopeFilterPlaceholder": "Type to filter…",
  "issueProvider.scopeNoMatches": "No matching project",
  "issueOAuth.method.label": "Connection method",
  "issueOAuth.method.oauth": "Sign in with {provider} (OAuth)",
  "issueOAuth.method.pat": "Access token (PAT)",
  "issueOAuth.clientId.label": "OAuth app Client ID",
  "issueOAuth.clientId.placeholder": "Client ID (optional)",
  "issueOAuth.clientId.hint":
    "Self-hosted: register an OAuth app on your server and paste its Client ID to sign in with OAuth. Leave it empty to use an access token.",
  "issueOAuth.accounts.title": "Connected accounts",
  "issueOAuth.accounts.none": "No {provider} account is connected yet.",
  "issueOAuth.accounts.scopes": "Permissions: {scopes}",
  "issueOAuth.accounts.sharedWith": "Also used by {count} other project(s)",
  "issueOAuth.accounts.use": "Use",
  "issueOAuth.accounts.inUse": "In use",
  "issueOAuth.status.connected": "Connected",
  "issueOAuth.status.needsReconnect": "Needs reconnect",
  "issueOAuth.connect": "Connect with {provider}",
  "issueOAuth.connectAnother": "Connect another account",
  "issueOAuth.reconnect": "Reconnect",
  "issueOAuth.disconnectAccount": "Disconnect account",
  "issueOAuth.disconnect.confirm":
    "Disconnect {account}? ADGitter will forget this sign-in.",
  "issueOAuth.disconnect.affects":
    "Other projects use this account and will need to sign in again:",
  "issueOAuth.disconnect.revokeManual":
    "ADGitter couldn't revoke access at {provider}. To remove it completely, revoke ADGitter in your {provider} account settings.",
  "issueOAuth.flow.deviceTitle": "Enter this code on {provider}",
  "issueOAuth.flow.deviceHelp":
    "Copy the code, then open the page and paste it there.",
  "issueOAuth.flow.copyOpen": "Copy and open",
  "issueOAuth.flow.copied": "Code copied",
  "issueOAuth.flow.browserTitle": "Waiting for authorization",
  "issueOAuth.flow.browserHelp":
    "Finish signing in to {provider} in your browser. This updates automatically.",
  "issueOAuth.flow.reopen": "Open the browser again",
  "issueOAuth.flow.waiting": "Waiting for authorization…",
  "issueOAuth.flow.expired": "The code expired. Start again.",
  "issueOAuth.boundVia": "Signed in as",
  "issueOAuth.issue.reconnect":
    "Your connection to {provider} is no longer valid. Please reconnect.",
  "issueOAuth.issue.permission":
    "{provider} refused access. Either an organization admin hasn't approved ADGitter, or this account can't see the repository or project you picked. Check both, or use an access token instead.",
  "issueOAuth.issue.generic": "Couldn't sign in with {provider}. Try again.",
  "issueOAuth.usePatInstead": "Use an access token instead",
  "issueOAuth.siteInaccessible":
    "This account can't access {site}. Connect an account that can, or check the site URL.",
  "issueOAuth.privacy":
    "Jira and Asana sign-ins pass the token through ADGitter's server once, only to exchange it. The server never stores it.",
  "error.OAUTH_NOT_CONFIGURED":
    "Signing in with OAuth isn't available in this build. Use an access token instead.",
  "issue.empty.needsReconnect":
    "Your sign-in to this repository's issue tracker is no longer valid. Reconnect in [[Settings → Issue Panel]].",
  "issue.empty.siteInaccessible":
    "The connected account can't access this repository's Jira site. Connect another account in [[Settings → Issue Panel]].",
  "issue.empty.permissionDenied":
    "The issue tracker refused access. Either an organization admin hasn't approved ADGitter, or this account can't see this repository's issues — check that issues are turned on for it. You can also use an access token in [[Settings → Issue Panel]].",
  "firstUse.issue.oauth.intro":
    "Sign in with {provider} — no token to create. Open Settings → Issue Panel and choose OAuth. The token steps below are for when OAuth is blocked, and for self-hosted servers.",
  // new token dialog
  "error.REPO_NOT_FOUND": "Repository not found",
  "error.INVALID_PATH": "Invalid path",
  "error.GIT_ERROR": "Git error",
  "error.IO_ERROR": "File-system error",
  "error.INTERNAL_ERROR": "Something went wrong",
  "error.FEATURE_LOCKED": "This feature needs a paid plan",
  // Distinct from FEATURE_LOCKED on purpose: whoever sees these has most
  // likely paid, so neither may read as "buy something". Each names the one
  // action that fixes it.
  "error.LICENSE_DEVICE_MISMATCH":
    "This license is registered to another device. Sign in again to use it here.",
  "error.LICENSE_EXPIRED":
    "Your license has expired. Renew it to keep using paid features.",
  "error.NOT_SIGNED_IN": "Sign in to continue",
  "error.NO_SUBSCRIPTION": "No subscription found",
  "error.CONFLICT": "Conflict",
  "error.OPERATION_IN_PROGRESS": "Finish or abort the in-progress {op} first",
  "error.UNTRACKED_WOULD_BE_OVERWRITTEN":
    "Untracked files would be overwritten: {paths}. Move or delete them, or commit them, then retry.",
  "error.REMOTE_UPSTREAM_MISMATCH":
    "That local branch tracks a different remote branch",
  "error.MERGE_COMMIT_IN_RANGE": "Can't rewrite across a merge commit",
  "error.INVALID_OPERATION": "Can't do that",
  "error.PUSH_REJECTED":
    "The remote rejected the push — pull its new commits first, then push again",
  "error.AUTH_REQUIRED":
    "This remote needs authentication. Add an access token in Settings → General → Access token (or in the clone dialog), or set up an SSH key.",
  "error.AUTH_FAILED":
    "The remote rejected your credentials. Check that the access token is correct, has not expired and has the needed scopes, or that your SSH key is registered with the host.",
  "error.PERMISSION_DENIED":
    "No permission for this remote — check that the access token can write to this repository",
  "error.REMOTE_NOT_FOUND":
    "Remote repository not found — check the remote URL (a private repository also looks like this to a token that can't see it)",
  "error.NETWORK_ERROR":
    "Couldn't reach the remote — check your internet connection, proxy or VPN, then try again",
  "error.LOCKED":
    "Another Git process is using this repository — wait for it to finish (or remove the stale .lock file), then try again",
  "error.UNCOMMITTED_CHANGES":
    "You have uncommitted changes that this would overwrite. Commit or stash them, then try again.",
  "error.ALREADY_EXISTS": "That name already exists",
  "error.INVALID_NAME": "Not a valid name",
  "error.FILE_ACCESS_DENIED":
    "Permission denied on a local file — check the folder's permissions",
  "error.FILE_NOT_FOUND": "File or folder not found",
  "error.DISK_FULL": "The disk is full. Free some space, then try again.",
  "error.TRACKER_AUTH":
    "The issue tracker rejected the access token. Check it in Settings → Issue Panel.",
  "error.TRACKER_RATE_LIMIT":
    "The issue tracker is limiting requests right now. Try again in a moment.",
  "error.conflict":
    "{short} conflicts with the target. Resolve the conflict or undo the operation.",
  // issue panel & lifecycle
  "toolbar.issues": "Issues",
  "issue.search": "Search issues…",
  "issue.backToList": "Back to issue list",
  "issue.overflow": "More actions",
  "issue.refresh": "Refresh from provider",
  "issue.lockedUpsell": "Issue tracking requires the Advance plan.",
  "issue.boundBranch": "Bound branch",
  "issue.linkedBranches": "Linked branches",
  // Panel opened with nothing to show — step 4 of the default-content chain.
  "issue.empty.title": "Issues",
  "issue.empty.pick": "Choose an issue to open.",
  "issue.empty.none": "This project has no issues yet.",
  "issue.empty.projectsFailed": "Could not load projects.",
  "issue.empty.retryProjects": "Retry",
  "issue.empty.pickProject": "Choose a project to view its issues.",
  "issue.empty.noMatch": "No issues match your search.",
  // Why the panel is empty, each naming its own fix (lib/issues/emptyReason.ts).
  // The `[[…]]` markers wrap the Settings → Issue Panel phrase so a future
  // renderer can split the string on them and turn that span into a link
  // that opens Settings on the Issue Panel tab. This is NOT HTML — the
  // renderer escapes both the wrapped and unwrapped halves as plain text —
  // so these strings must never be passed to `{@html}`. A string without
  // the marker (e.g. if a locale drops it) simply renders as plain text.
  "issue.empty.unbound":
    "No issue tracker is connected to this repository. Connect one in [[Settings → Issue Panel]].",
  "issue.empty.credentialMissing":
    "The access token for this repository's issue tracker is missing. Enter it again in [[Settings → Issue Panel]].",
  "issue.empty.loadFailed":
    "Couldn't load issues. Check your connection, or check the token in [[Settings → Issue Panel]].",
  "issue.hoursUnit": "h",
  "issue.status.created": "Created",
  "issue.status.in_progress": "In Progress",
  "issue.status.done": "Done",
  "issue.status.rejected": "Rejected",
  "issue.field.project": "Project",
  "issue.field.status": "Status",
  "issue.field.labels": "Labels",
  "issue.field.assignee": "Assignee",
  "issue.field.due": "Due",
  "issue.field.milestone": "Milestone",
  "issue.field.spend": "Spend",
  "issue.field.cost": "Cost",
  "issue.dueStart": "Start",
  "issue.dueEnd": "End",
  "issue.dueInvalid": "Start date must be on or before the end date.",
  "issue.noAssignee": "Unassigned",
  "issue.noMilestone": "No milestone",
  // Issue multi-select epic: the Project field's chip picker (Asana) reuses
  // this both as its placeholder (no project picked yet) and its
  // empty-filter text — same dual role `issue.noAssignee`/`issue.noMilestone`
  // already play for the single-select pickers.
  "issue.noProject": "No project",
  "issue.addLabel": "Add label",
  "issue.spendLockedHint": "Editable while in progress",
  // Shown next to a disabled field
  // whose provider can't write it back honestly — `{reason}` is the
  // adapter-supplied explanation (see each adapter's `unsupportedFields`).
  "issue.field.unsupportedHint": "Not supported by this tracker: {reason}",
  // The panel's failed-write
  // banner. `{reason}` is the provider's OWN message (a `ProviderError`'s),
  // never a generic apology — the recovery step differs per failure.
  // The two field-caveat
  // notices — a field that WRITES, but whose write has a consequence. The
  // `destructive` wording is deliberately louder than the `side_effect` one
  // (see `CaveatSeverity` in adapters/adapter.ts for why they must differ).
  "issue.field.caveatHint": "Note: {reason}",
  "issue.field.caveatDestructive": "Warning — this deletes data: {reason}",
  "issue.error.saveFailed":
    "Couldn't save the change, so it was reverted: {reason}",
  "issue.error.refreshFailed": "Couldn't refresh this issue: {reason}",
  "issue.error.actionFailed": "The action didn't fully complete: {reason}",
  "issue.action.new": "New…",
  "issue.action.reject": "Reject",
  "issue.action.start": "Start",
  "issue.action.startNewBranch": "New branch & start",
  "issue.action.startJustGo": "Start without a branch",
  "issue.action.withdraw": "Withdraw",
  "issue.action.done": "Done",
  "issue.action.doneUpdateSpent": "Log time spent & close",
  "issue.action.doneJustClose": "Close without logging time",
  "issue.action.reopen": "Reopen",
  "issue.rejectedReason": "Rejected: {reason}",
  "issue.comments.title": "Comments",
  "issue.comments.empty": "No comments yet.",
  "issue.comments.placeholder": "Write a comment…",
  "issue.comments.mentionUsers": "People",
  "issue.comments.mentionIssues": "Issues",
  "issue.comments.mentionNone": "No match",
  "issue.comments.send": "Send",
  "issue.composer.title": "New branch & start",
  "issue.composer.type": "Type",
  "issue.composer.desc": "Short description",
  "issue.composer.preview": "Branch name",
  "issue.composer.confirm": "Create & check out",
  "issue.composer.invalid": "Enter a description to generate the branch name.",
  "issue.reject.title": "Reject issue",
  "issue.reject.prompt": "Enter a reason. It will be saved on the issue.",
  "issue.reject.placeholder": "Reason…",
  "issue.reject.confirm": "Reject",
  "issue.reject.required": "A reason is required.",
  "issue.new.title": "New issue",
  "issue.new.titleField": "Title",
  "issue.new.project": "Project",
  "issue.new.labels": "Labels (comma-separated)",
  "issue.new.projectFixed":
    "Set by the provider — issues live in this repository.",
  "issue.new.labelsPick": "Quick pick",
  "issue.new.labelsNone": "This repository has no labels yet.",
  "issue.new.description": "Description",
  "issue.new.descriptionHint": "Markdown — @ mentions people, # links an issue",
  "issue.new.confirm": "Create",
  // create MR / issue from a commit
  "integration.createMr": "Create Merge Request",
  "integration.createIssue": "Create Issue",
  "integration.noToken":
    "To create merge requests or issues, set an HTTPS remote URL and access token in Settings → General.",
  "integration.composeMr": "New merge request",
  "integration.composeIssue": "New issue",
  "integration.titleField": "Title",
  "integration.target": "Provider",
  "integration.targetBranch": "Target branch",
  "integration.creating": "Creating…",
  "integration.created": "Created:",
  "integration.authError":
    "Authentication failed. Check the access token in Settings → General.",
  "integration.failed": "Request failed. Try again.",
  // --- i18n audit: previously-hardcoded UI strings ---
  "branchEdit.title": "Edit branch",
  "search.scopeLabel": "Search scope",
  "graph.commitLabel": "Select or drag commit {sha}",
  "graph.commitHint":
    "Click to select · drag onto a branch/commit to cherry-pick or reorder",
  "graph.mergeHint": "Drag onto another branch head to merge",
  "graph.crownHint":
    "Click to select HEAD · drag onto a commit to reset (Shift = hard reset, {mod} = soft reset)",
  "graph.crownLabel": "Select or move HEAD",
  "graph.newCommit": "New commit",
  "menu.dismiss": "Dismiss menu",
  "colorPicker.sv": "Saturation and value",
  "colorPicker.hue": "Hue",
  "colorPicker.hex": "Hex",
  "clone.title": "Clone repository",
  "diff.close": "Close diff",
  "diff.title": "File diff",
  "branchesPanel.filter": "Filter",
  "branchesPanel.localHint":
    "Click to select, double-click to check out {name}",
  "branchesPanel.cannotDeleteCurrent": "Cannot delete the current branch",
  "branchesPanel.delete": "Delete",
  "branchesPanel.remoteHint": "Double-click or right-click to check out {name}",
  "branchesPanel.remoteTag": "remote",
  "branchesPanel.deleteTag": "Delete tag",
  "branchesPanel.newTagPlaceholder": "New tag at HEAD",
  "branchesPanel.branchesHeading": "Branches",
  "branchesPanel.tagsHeading": "Tags",
  "themeStore.previewSubject": "commit subject",
  // guided tutorial — step copy
  "tutorial.hint.info": "Click Next to continue.",
  "tutorial.hint.busy": "Setting up…",
  "tutorial.welcome.title": "Welcome to ADGitter",
  "tutorial.welcome.body":
    "Merge, rebase, cherry-pick and reset by dragging on the commit graph. This tour uses a practice repository, so your projects are not affected.",
  "tutorial.choose.title": "Take the tour?",
  "tutorial.choose.body":
    "Learn each gesture on a practice repository (about 10 minutes), or skip and start using ADGitter. You can replay it from the account menu.",
  "tutorial.createDemo.title": "Create a practice repository",
  "tutorial.createDemo.body":
    "ADGitter will create a small demo repository in its app data folder. Your repositories and account are not affected. Click Create demo to begin.",
  "tutorial.createDemo.hint": "Click Create demo to continue.",
  "tutorial.createDemo.primary": "Create demo",
  "tutorial.tourGraph.title": "Reading the graph",
  "tutorial.tourGraph.body":
    "Each row is a commit, newest at the top. Colored lanes show where branches split and merge. This repository already has a merged side branch and a tagged release.",
  "tutorial.tourCommit.title": "A commit",
  "tutorial.tourCommit.body":
    "Each circle is a commit. Where two lanes join, the commit is a merge, such as “Merge branch 'docs/intro'”. Click a commit to select it and see its details.",
  "tutorial.tourBranch.title": "Branch chips",
  "tutorial.tourBranch.body":
    "The colored chip next to a commit is a branch. Click it to select the branch, double-click to check it out, or drag it onto your current branch to merge. The small v0.0.1 label is a tag.",
  "tutorial.tourHead.title": "The HEAD crown",
  "tutorial.tourHead.body":
    "The crown marks HEAD, the commit you're on. Drag it onto an older commit to reset your branch to it.",
  "tutorial.tourHandle.title": "The merge handle",
  "tutorial.tourHandle.body":
    "Hover over a branch tip to show a round handle. Drag the handle onto another branch tip to merge the two.",
  "tutorial.firstCommit.title": "Make your first commit",
  "tutorial.firstCommit.body":
    "ADGitter added a few new files to the demo. Open the Changed files panel, hover over each file and press its “+” button to stage it, then enter a message and commit.",
  "tutorial.firstCommit.hint":
    "Hover over a file and press its “+” button to stage it, then commit.",
  "tutorial.seedHistory.title": "A busier history",
  "tutorial.seedHistory.body":
    "ADGitter added more commits, three branches and two tags to practice on. Look around, then click Next.",
  "tutorial.selectCommit.title": "Select a commit",
  "tutorial.selectCommit.body":
    "Click a commit to select it and open its details. Most gestures start with a selection.",
  "tutorial.selectCommit.hint": "Click one commit in the graph.",
  "tutorial.selectMany.title": "Select several commits",
  "tutorial.selectMany.body":
    "Drag a box around two or more commits, starting from an empty area, or hold {mod} and click commits. Selected commits move or copy as a group.",
  "tutorial.selectMany.hint": "Box-select at least two commits.",
  "tutorial.mergeDrag.title": "Merge by dragging",
  "tutorial.mergeDrag.body":
    "Hover over the tip of feature/login until the round handle appears, then drag it onto main and confirm.",
  "tutorial.mergeDrag.hint":
    "Drag the round handle on feature/login onto main.",
  "tutorial.branchSelect.title": "Select a branch",
  "tutorial.branchSelect.body":
    "Click the feature/theme chip to select the whole branch. You'll rebase it in the next step.",
  "tutorial.branchSelect.hint": "Click the feature/theme chip.",
  "tutorial.rebase.title": "Rebase a branch",
  "tutorial.rebase.body":
    "Drag feature/theme onto main to replay its commits on top of main, then confirm.",
  "tutorial.rebase.hint": "Drag feature/theme onto the main chip.",
  "tutorial.cherryPick.title": "Cherry-pick a commit",
  "tutorial.cherryPick.body":
    "Click the “Try faster render” commit on the experiment branch, then hold Alt (⌥ on Mac) and drag it onto the main chip. Only that commit is copied to main.",
  "tutorial.cherryPick.hint":
    "Alt-drag “Try faster render” onto the main chip.",
  "tutorial.undo.title": "Undo the last operation",
  "tutorial.undo.body":
    "Click Undo in the toolbar to reverse the last operation (the cherry-pick). There is no redo.",
  "tutorial.undo.hint": "Click Undo in the toolbar.",
  "tutorial.reset.title": "Reset with the HEAD crown",
  "tutorial.reset.body":
    "Drag the HEAD crown onto an older commit on main, then confirm. A plain drag does a mixed reset; hold Shift for hard (discards changes) or {mod} for soft.",
  "tutorial.reset.hint": "Drag the crown onto an older commit on main.",
  "tutorial.undoReset.title": "Undo the reset",
  "tutorial.undoReset.body": "Click Undo to move main back to where it was.",
  "tutorial.undoReset.hint": "Click Undo in the toolbar.",
  "tutorial.checkout.title": "Check out a branch",
  "tutorial.checkout.body":
    "Double-click the feature/theme chip to switch to it. The crown moves to that branch.",
  "tutorial.checkout.hint": "Double-click the feature/theme chip.",
  "tutorial.openDetail.title": "Open commit details",
  "tutorial.openDetail.body":
    "Click the “Add config” commit. Its details list the changed files, including secrets.env, which should never have been committed.",
  "tutorial.openDetail.hint": "Click the “Add config” commit.",
  "tutorial.purge.title": "Purge a file from history",
  "tutorial.purge.body":
    "In the details panel, hover over secrets.env and press the trash button (“Remove file from history”), then confirm. This commit and all later ones are rewritten.",
  "tutorial.purge.hint": "Hover over secrets.env and press its trash button.",
  "tutorial.addFile.title": "Add a file to a past commit",
  "tutorial.addFile.body":
    "A safe template, secrets.example.env, is now in your working folder. In the details panel, press “Add file”, pick secrets.example.env from the list, then confirm. It is added to the “Add config” commit.",
  "tutorial.addFile.hint":
    "Press “Add file”, then pick secrets.example.env from the list.",
  "tutorial.reword.title": "Fix a commit message",
  "tutorial.reword.body":
    "The commit “Add drak theme” has a typo. Select it, choose “Edit commit message” in its details panel and change it to “Add dark theme”.",
  "tutorial.reword.hint": "Edit the message of “Add drak theme”.",
  "tutorial.pushRejected.title": "Push your work",
  "tutorial.pushRejected.body":
    "Click Push. It will be rejected because you rewrote history that is already on the remote.",
  "tutorial.pushRejected.hint": "Click Push in the toolbar.",
  "tutorial.forcePush.title": "Force push",
  "tutorial.forcePush.body":
    "A force push replaces the remote branch with yours. Open the push options menu, choose Force push and confirm. Use with care on shared branches.",
  "tutorial.forcePush.hint": "Open the push options and choose Force push.",
  "tutorial.logIntro.title": "Log Anytime",
  "tutorial.logIntro.body":
    "While ADGitter is open, Log Anytime saves snapshots of your working folder to a separate branch, so uncommitted work isn't lost.",
  "tutorial.logOn.title": "Turn Log Anytime on",
  "tutorial.logOn.body":
    "Click Log Anytime in the toolbar. A blinking red dot means it's recording.",
  "tutorial.logOn.hint": "Click the Log Anytime button.",
  "tutorial.logSim.title": "Snapshots appear",
  "tutorial.logSim.body":
    "ADGitter added a few sample snapshots. They appear on the adgitter-log branch in the graph.",
  "tutorial.logOff.title": "Turn it off again",
  "tutorial.logOff.body":
    "Click Log Anytime again to stop recording. The red dot disappears.",
  "tutorial.logOff.hint": "Click the Log Anytime button again.",
  "tutorial.theme.title": "Pick a theme",
  "tutorial.theme.body":
    "Open Settings (gear icon) → Personalize, apply a graph theme and click OK.",
  "tutorial.theme.hint":
    "Open Settings, apply a different theme, then click OK.",
  "tutorial.issueBranch.title": "Branch from an issue",
  "tutorial.issueBranch.body":
    "Open the Issues panel and create a branch from an issue. ADGitter names the branch and links it for you. These sample issues aren't sent anywhere.",
  "tutorial.issueBranch.hint": "Open Issues and create a branch for an issue.",
  "tutorial.issueStatus.title": "Keep the issue up to date",
  "tutorial.issueStatus.body":
    "Change the issue's status, for example to In Progress, without leaving ADGitter.",
  "tutorial.issueStatus.hint": "Change the issue's status in the panel.",
  "tutorial.finish.title": "You're all set",
  "tutorial.finish.body":
    "The demo repository will now be removed. Next, a short guide shows how to open your repository, connect a remote and create access tokens.",
  "tutorial.finish.primary": "Start using ADGitter",
} as const;

export type MessageKey = keyof typeof en;
export type Catalog = Partial<Record<MessageKey, string>>;

const zhHant: Catalog = {
  "common.cancel": "取消",
  "common.confirm": "確認",
  "common.ok": "確定",
  "common.create": "建立",
  "common.reset": "重設",
  "common.dismiss": "關閉",
  "topbar.repoFallback": "儲存庫",
  "topbar.searchScope": "此專案",
  "topbar.settings": "設定",
  "topbar.account": "帳號",
  "topbar.back": "返回儲存庫列表",
  "search.placeholder": "搜尋提交、分支、標籤…",
  "search.noResults": "沒有符合項目",
  "search.scope.commits": "提交",
  "search.scope.message": "訊息",
  "search.scope.author": "作者",
  "search.scope.hash": "Hash",
  "search.scope.time": "時間",
  "search.scope.branch": "分支",
  "search.scope.tag": "標籤",
  "search.placeholder.commits": "搜尋提交…",
  "search.placeholder.message": "搜尋提交訊息…",
  "search.placeholder.author": "搜尋作者姓名或電子郵件…",
  "search.placeholder.hash": "搜尋提交 hash…",
  "search.placeholder.time": "搜尋日期，例如 2026-08 或 2026-08-19…",
  "search.placeholder.branch": "搜尋分支…",
  "search.placeholder.tag": "搜尋標籤…",
  "logAnytime.enable": "啟用 Log Anytime",
  "logAnytime.desc": "ADGitter 開啟期間，定時將工作目錄快照存到專用分支。",
  "logAnytime.branch": "記錄分支",
  "logAnytime.interval": "每隔",
  "logAnytime.minutes": "分鐘",
  "logAnytime.paidSection": "背景執行與快照整合（Advance+）",
  "logAnytime.background": "在背景執行",
  "logAnytime.periodicSquash": "定期快照整合",
  "logAnytime.autoPush": "自動推送",
  "logAnytime.backgroundAutoPush": "背景執行時自動推送",
  "logAnytime.locked": "需要 Advance 方案",
  "logAnytime.compactNow": "立即整合",
  "logAnytime.compacting": "整合中…",
  "logAnytime.compactDone": "已整合快照。",
  "logAnytime.compactNoop": "沒有需要整合的快照。",
  "logAnytime.compactFailed": "無法整合快照，請稍後再試。",
  "logAnytime.noRepo": "開啟儲存庫後才能設定 Log Anytime。",
  "crash.title": "發生錯誤",
  "crash.body":
    "ADGitter 發生非預期的錯誤，你的儲存庫不受影響。重新載入即可繼續。",
  "crash.reported": "已送出診斷報告。",
  "crash.reload": "重新載入",
  "crash.dismiss": "關閉",
  "user.language": "語言",
  "user.upgrade": "升級",
  "user.logout": "登出",
  "user.replayTutorial": "重新播放教學",
  "user.signIn": "登入",
  "user.signingIn": "請於瀏覽器中繼續…",
  "user.signedOut": "尚未登入",
  "user.signInUnavailable": "目前無法登入",
  "user.planCurrent": "目前方案：{plan}",
  "user.planTrialDays": "目前方案：{plan}（試用中 · 剩 {n} 天）",
  "user.planTrialLastDay": "目前方案：{plan}（試用中 · 最後一天）",
  "user.manageSubscription": "管理訂閱",
  "user.manageSubscriptionTitle":
    "在瀏覽器開啟：取消訂閱、更換付款方式或查看帳單",
  "portal.noSubscription": "找不到此帳號的訂閱。",
  "welcome.greeting": "歡迎",
  "welcome.greetingName": "歡迎 {name}",
  "welcome.newOpen": "新增 / 開啟",
  "welcome.removeRecent": "從最近項目移除",
  // 導覽教學 — 覆蓋層與提示卡
  "tutorialUi.dialogLabel": "互動式教學",
  "tutorialUi.progressLabel": "第 {index} 步，共 {total} 步",
  "tutorialUi.back": "上一步",
  "tutorialUi.next": "下一步",
  "tutorialUi.continue": "繼續",
  "tutorialUi.retry": "重試",
  "tutorialUi.working": "處理中…",
  "tutorialUi.blockedHint":
    "目前只能操作醒目標示的區域，請依照卡片中的步驟進行。",
  "tutorialUi.exit": "結束教學",
  "tutorialUi.exitConfirmTitle": "要結束教學嗎？",
  "tutorialUi.exitConfirmBody":
    "示範儲存庫會被移除。之後隨時可以從帳號選單重新播放教學。",
  "tutorialUi.exitKeep": "繼續教學",
  "tutorialUi.exitConfirm": "結束",
  // 導覽教學 — 歡迎導覽
  "welcomeTour.title": "歡迎使用 ADGitter",
  "welcomeTour.intro": "用手勢操作的 Git 用戶端。你可以這樣使用：",
  "welcomeTour.graph.title": "可以直接操作的圖形",
  "welcomeTour.graph.body": "以分線地圖呈現完整歷史，可直接點選、框選與拖曳。",
  "welcomeTour.drag.title":
    "拖曳即可合併(Merge)、變基(Rebase)、揀選(Cherry-pick)提交(Commit)",
  "welcomeTour.drag.body":
    "把分支(Branch)或提交(Commit)拖放到另一個上，確認即可完成。",
  "welcomeTour.undo.title": "一鍵復原(Undo)",
  "welcomeTour.undo.body":
    "合併(Merge)、變基(Rebase)或重設(Reset)後想反悔，按一下即可復原。",
  "welcomeTour.surgery.title": "歷史修整",
  "welcomeTour.surgery.body":
    "清除不該提交(Commit)的檔案、補上漏掉的檔案，或修正舊提交的訊息。",
  "welcomeTour.logAnytime.title": "Log Anytime 自動快照",
  "welcomeTour.logAnytime.body":
    "自動為你的工作建立快照，隨時可以回到任一時間點。",
  "welcomeTour.themes.title": "主題",
  "welcomeTour.themes.body": "在主題商店更換圖形的配色與樣式。",
  "welcomeTour.issues.title": "內建議題追蹤",
  "welcomeTour.issues.body":
    "連接 Jira、Asana、GitLab 或 GitHub，從議題建立分支(Branch)，並在工作時同步更新議題。",
  "welcomeTour.next": "下一步",
  "welcomeTour.back": "上一步",
  "welcomeTour.pageLabel": "第 {page} 頁，共 {total} 頁",
  "welcomeTour.choiceTitle": "你想怎麼開始？",
  "welcomeTour.startTitle": "開始互動式教學",
  "welcomeTour.startBody":
    "在示範儲存庫上練習每一種手勢，不會影響你自己的專案。",
  "welcomeTour.directTitle": "直接使用 ADGitter",
  "welcomeTour.directBody": "略過教學。之後隨時可以從帳號選單重新播放。",
  // 首次使用指南
  "firstUse.title": "開始使用",
  "firstUse.pageLabel": "第 {page} 頁，共 {total} 頁",
  "firstUse.next": "下一步",
  "firstUse.back": "上一步",
  "firstUse.close": "關閉",
  "firstUse.repo.title": "從一個儲存庫開始",
  "firstUse.repo.intro":
    "ADGitter 使用電腦資料夾中的 Git 儲存庫，請從歡迎畫面開始。",
  "firstUse.repo.createTitle": "建立空的儲存庫",
  "firstUse.repo.createBody":
    "按「新增 / 開啟」，選擇尚未成為 Git 儲存庫的資料夾，再按「建立」。",
  "firstUse.repo.openTitle": "開啟現有的儲存庫",
  "firstUse.repo.openBody":
    "按「新增 / 開啟」並選擇含有 Git 儲存庫的資料夾，或點選最近使用的專案。",
  "firstUse.remote.title": "連接遠端(Remote)",
  "firstUse.remote.intro":
    "GitHub、GitLab、Bitbucket 或 Azure DevOps 上的遠端(Remote)儲存庫，是你備份與分享提交(Commit)的地方。",
  "firstUse.remote.cloneTitle": "從遠端(Remote)開始",
  "firstUse.remote.cloneBody":
    "在「新增 / 開啟」中選擇「複製遠端(Remote)儲存庫」，貼上 Git 網址、選擇位置；若是私人儲存庫，再加上存取權杖。",
  "firstUse.remote.settingsTitle": "為本機儲存庫加上遠端(Remote)",
  "firstUse.remote.settingsBody":
    "先在你的服務商建立一個空的儲存庫，再開啟「設定 → 一般 → 遠端與驗證」，輸入它的 HTTPS 網址與存取權杖。",
  "firstUse.remote.sshHint":
    "想用 SSH？把遠端網址留空，ADGitter 就會以你的 SSH 金鑰連線。",
  "firstUse.tokens.title": "個人存取權杖",
  "firstUse.tokens.intro":
    "個人存取權杖（PAT）讓 ADGitter 不需你的密碼就能推送(Push)、拉取與讀取議題。請在服務商網站建立後貼到 ADGitter。",
  "firstUse.tokens.where":
    "Git 權杖請填在「設定 → 一般 → 存取權杖」；議題追蹤的權杖請填在「設定 → 議題面板」。",
  "firstUse.tokens.safety":
    "請把權杖當成密碼：只給必要的權限、設定到期日，且絕不分享或提交(Commit)到儲存庫。",
  "firstUse.tokens.tabGit": "Git 服務商",
  "firstUse.tokens.tabIssues": "議題追蹤",
  "firstUse.tokens.openPage": "開啟權杖頁面",
  "firstUse.tokens.scopes": "所需權限",
  "firstUse.tokens.steps": "建立方式",
  "firstUse.git.github.scopes":
    "經典權杖：repo 範圍。細粒度權杖：Repository permissions → Contents：Read and write。",
  "firstUse.git.github.steps":
    "開啟 Settings → Developer settings → Personal access tokens。\n選擇 Generate new token。\n設定上述權限後產生並複製權杖。GitHub 只會顯示一次。",
  "firstUse.git.gitlab.scopes":
    "read_repository 與 write_repository 範圍（或 api）。",
  "firstUse.git.gitlab.steps":
    "開啟 User settings → Access tokens，選擇 Add new token。\n命名、設定到期日，並勾選上述範圍。\n建立後複製權杖。",
  "firstUse.git.bitbucket.scopes":
    "具備 Repositories：Write（已包含 Read）權限的 Repository Access Token。應用程式密碼已不再有效。",
  "firstUse.git.bitbucket.steps":
    "開啟你的儲存庫，前往 Repository settings → Security → Access tokens。\n選擇 Create Repository Access Token 並命名。\n勾選 Repositories：Write（已包含 Read），建立後複製權杖。",
  "firstUse.git.azure.scopes": "Code：Read & write。",
  "firstUse.git.azure.steps":
    "開啟 User settings → Personal access tokens，選擇 New Token。\n選擇你的組織與到期日，再選 Custom defined 範圍。\n勾選 Code：Read & write，建立後複製權杖。",
  "firstUse.issue.jira.scopes":
    "Atlassian API 權杖（不需勾選範圍）。你的帳號需要有該專案編輯議題的權限，並搭配你的 Atlassian 電子郵件使用。",
  "firstUse.issue.jira.steps":
    "開啟 Atlassian API tokens 頁面，選擇 Create API token。\n輸入標籤並設定到期日。\n建立後複製權杖。",
  "firstUse.issue.asana.scopes":
    "個人存取權杖，權限與你的 Asana 帳號相同（不需勾選範圍）。",
  "firstUse.issue.asana.steps":
    "在 Asana 開發者主控台開啟 My apps。\n選擇 Create new token 並命名。\n複製權杖。",
  "firstUse.issue.gitlab.scopes": "api 範圍。",
  "firstUse.issue.gitlab.steps":
    "開啟 User settings → Access tokens，選擇 Add new token。\n命名、設定到期日並勾選 api。\n建立後複製權杖。",
  "firstUse.issue.github.scopes":
    "細粒度權杖：Repository permissions → Issues：Read and write。經典權杖則需要 repo 範圍。",
  "firstUse.issue.github.steps":
    "開啟 Settings → Developer settings → Fine-grained tokens，選擇 Generate new token。\n選擇儲存庫並設定 Issues：Read and write。\n產生後複製權杖。",
  "firstUse.done.title": "一切就緒",
  "firstUse.done.body": "開啟或建立一個儲存庫即可開始。",
  "window.lockedUpsell": "多視窗需要付費方案，請至「設定 → 方案」升級。",
  "toolbar.branches": "分支與標籤",
  "toolbar.files": "變更的檔案",
  "toolbar.push": "推送",
  "toolbar.pushOptions": "更多推送選項",
  "toolbar.forcePush": "強制推送",
  "toolbar.pull": "拉取",
  "toolbar.undo": "復原",
  "toolbar.undoBlockedExternal":
    "此儲存庫已在 ADGitter 以外被變更，因此無法復原。在這裡進行下一次變更後即可再次使用。",
  "toolbar.logAnytime": "Log Anytime",
  "toolbar.logAnytimeProjects": "背景執行中的專案",
  "toolbar.logAnytimeRunning": "正在背景執行",
  "toolbar.logAnytimeEmpty": "目前沒有專案在背景執行",
  "toolbar.logAnytimeLastSnapshot": "上次快照 {time}",
  "toolbar.logAnytimeNoSnapshot": "尚無快照",
  "toolbar.logAnytimeError": "錯誤：{error}",
  "status.ahead": "領先",
  "status.behind": "落後",
  "status.signedOut": "未登入",
  "status.configUnreadable": "無法讀取儲存庫設定",
  "status.configUnreadableHint":
    "無法讀取 adgitter.config.json，目前使用預設設定。原始檔案已備份至 {file}。",
  "status.configUnsavableHint":
    "無法讀取或備份 adgitter.config.json。在你修正或移走此檔案前，設定變更不會被儲存。",
  "time.today": "今天",
  "time.yesterday": "昨天",
  "empty.openRepo": "開啟儲存庫",
  "empty.openHint": "選擇一個本機 Git 儲存庫開始使用。",
  "empty.firstBranch": "建立你的第一個分支",
  "clone.gitUrl": "遠端網址",
  "clone.pat": "個人存取權杖（PAT）",
  "clone.patHint": "私人 HTTPS 儲存庫需要填寫。公開儲存庫或 SSH 網址請留空。",
  "clone.cloning": "複製中…",
  "clone.recursive": "遞迴複製（包含子模組）",
  "clone.patToggle": "個人存取權杖（選填）",
  "welcome.cloneRemote": "從遠端複製",
  "confirm.createRepo": "此資料夾不是 Git 儲存庫，要在這裡建立嗎？",
  "common.close": "關閉",
  "files.title": "變更",
  "files.conflicted": "衝突",
  "files.staged": "已暫存",
  "files.changed": "已變更",
  "files.untracked": "未追蹤",
  "files.ignored": "已忽略",
  "files.loading": "載入中…",
  "files.clean": "工作目錄沒有變更。",
  "files.stage": "暫存",
  "files.unstage": "取消暫存",
  "files.discard": "捨棄變更",
  "files.openFile": "以預設編輯器開啟",
  "commit.message": "提交訊息",
  "commit.usingAccountEmail":
    "未設定 Git user.email，這次提交將以 {email} 作為作者。",
  "commit.usingAccountEmailHow":
    "如要改用其他電子郵件，請到「設定 → 一般 → Git 身分」設定。",
  "commit.title": "新增提交",
  "commit.create": "提交 {n}",
  "commit.creating": "提交中…",
  "commit.commitStaged": "提交 {count} 個暫存變更",
  "commit.nothingStaged": "沒有暫存的變更",
  "commitDetails.filter": "篩選",
  "commitDetails.loading": "載入變更中…",
  "commitDetails.noChanges": "沒有檔案變更。",
  "commitDetails.history": "檔案歷史",
  "commitDetails.historyEmpty": "此檔案沒有歷史紀錄。",
  "commitDetails.editMessage": "編輯提交訊息",
  "commitDetails.save": "儲存",
  "commitDetails.copyBranch": "複製分支名稱（{branch}）",
  "commitDetails.copyHash": "複製完整提交雜湊（{sha}）",
  "commitDetails.copied": "已複製",
  "commitDetails.viewDiff": "查看差異",
  "commitDetails.purgeFile": "從歷史紀錄移除此檔案",
  "commitDetails.linkedIssue": "開啟連結的議題",
  "commitDetails.addFile": "新增檔案",
  "commitDetails.addFilePickerTitle": "選擇工作目錄中的檔案",
  "commitDetails.addFileEmpty": "工作目錄中沒有變更的檔案。",
  "diff.loading": "載入差異中…",
  "diff.none": "沒有差異。",
  "diff.noChanges": "沒有變更。",
  "diff.binary": "二進位檔案 — 無文字差異。",
  "branchEdit.name": "分支名稱",
  "branchEdit.color": "顏色",
  "branchEdit.upstream": "上游",
  "branchEdit.upstreamNone": "（無）",
  "branchesPanel.addTag": "在此新增標籤",
  "branchesPanel.addTagPlaceholder": "標籤名稱",
  "branchesPanel.edit": "編輯",
  "branchesPanel.fork": "從此分叉",
  "branchesPanel.forkPlaceholder": "新分支名稱",
  "branchesPanel.goToIssue": "前往關聯的議題",
  "branchesPanel.noUpstream": "未設定上游",
  "confirmRewrite.note": "之後可以復原。",
  "confirmRewrite.messagePlaceholder": "新的提交訊息",
  "confirmRewrite.chooseBranch": "目標是哪一條分支？",
  "confirmRewrite.chooseSourceBranch": "來源是哪一條分支？",
  "confirmRewrite.chooseResetTarget": "要重設到哪一條分支或提交？",
  "general.autoPull": "自動拉取",
  "general.off": "關閉",
  "general.warning": "警告",
  "general.beforeCreateBranch": "建立分支前",
  "general.beforePush": "推送前",
  "general.beforeCommit": "提交前",
  "general.notify": "通知",
  "general.always": "總是",
  "general.autoPullSeconds": "倒數時間",
  "general.seconds": "秒",
  "autoPull.title": "{before}：要從遠端拉取嗎？",
  "autoPull.body": "「暫時不要」會直接繼續、不拉取；「取消」會停止這個操作。",
  "autoPull.skipped": "未拉取，繼續執行。",
  "autoPull.cancelled": "已取消操作。",
  "autoPull.failed": "{before}：拉取失敗，未執行操作。{reason}",
  "autoPull.conflicted":
    "{before}：拉取發生衝突，未執行操作。請先解決衝突再試一次。",
  "autoPull.pending": "請先回應目前的自動拉取提示。",
  "general.unstaged": "未暫存的檔案",
  "general.undoRedo": "復原上限",
  "general.times": "步",
  "general.git": "Git",
  "general.dryRun": "試跑",
  "general.gitIdentity": "Git 身分",
  "general.gitName": "Git 名稱",
  "general.gitEmail": "Git 電子郵件",
  "general.useProjectEmail": "使用此儲存庫的 Git 身分",
  "general.gitEmailHintGlobal": "套用於所有儲存庫（~/.gitconfig）",
  "general.gitEmailHintProject":
    "僅限此儲存庫（.git/config），會覆寫全域身分。",
  "general.useAccountIdentity": "使用已登入帳號身分",
  "general.accountIdentityHint":
    "僅限此儲存庫（.git/config），使用你帳號的名稱與電子郵件。",
  "general.accountIdentityNoAccount": "請先登入才能使用帳號身分",
  "general.identityFallbackHint": "未設定名稱或電子郵件，將使用預設值。",
  "general.hideGhosts": "隱藏未被參照的提交",
  "general.hideGhostsHint": "改寫歷史後，僅為復原而保留的舊提交",
  "general.remoteHeading": "遠端與驗證",
  "general.remoteUrl": "遠端網址",
  "general.accessToken": "存取權杖",
  "general.authHint": "用於透過 HTTPS 進行 fetch、pull 與 push。不支援密碼。",
  "general.openTokenPage": "如何取得權杖？",
  "general.remoteNoRepo": "開啟儲存庫後才能設定其遠端 URL 與存取權杖。",
  "general.remoteOverrideHint":
    "目前的遠端：{url}。輸入網址可改用該網址並搭配權杖；留空則沿用目前的遠端，以 SSH 金鑰連線。",
  "panel.resize": "拖曳以調整面板寬度",
  "remote.notHttps":
    "存取權杖只能用於 HTTPS 遠端，因此推送、拉取以及建立合併請求或議題已停用。請將遠端改為 HTTPS 網址，或清除權杖以改用 SSH。",
  "personalize.graphTheme": "圖表主題",
  "personalize.textSize": "文字大小",
  "personalize.small": "小",
  "personalize.medium": "中",
  "personalize.large": "大",
  "personalize.animations": "動畫回饋",
  "personalize.animationsHint":
    "提交、合併、rebase 或 cherry-pick 時，新的 commit 圓點會從來源圓點複製出來並移動到新位置。",
  "personalize.preview": "預覽",
  "personalize.apply": "套用",
  "personalize.inUse": "使用中",
  "personalize.font": "字型",
  "personalize.fontSystem": "系統預設",
  "personalize.fontSans": "無襯線",
  "personalize.fontMono": "等寬",
  "personalize.buy": "購買",
  "personalize.owned": "已擁有",
  "personalize.author": "作者",
  "personalize.refreshPurchase": "重新整理已購項目",
  "graphTheme.default.description": "內建的地鐵圖樣式——俐落的軌道與實心節點。",
  "graphTheme.midnight.description":
    "深藍色的夜間畫布，搭配柔和明亮的軌道，夜裡看也不刺眼。",
  "shortcut.pressKeys": "請按下按鍵…",
  "shortcut.conflict": "部分快捷鍵衝突，請先修改再儲存。",
  "shortcut.restoreDefaults": "還原預設",
  "shortcut.action.switchHandTool": "切換手形工具",
  "shortcut.action.pull": "拉取",
  "shortcut.action.push": "推送",
  "shortcut.action.newBranch": "新增分支",
  "shortcut.action.newTag": "新增標籤",
  "shortcut.action.showBranchPanel": "顯示分支面板",
  "shortcut.action.showTagPanel": "顯示標籤面板",
  "shortcut.action.showSettingPanel": "顯示設定面板",
  "menu.cherryPickOnto": "揀選到 {branch}",
  "menu.revert": "還原此提交",
  "menu.reword": "修改訊息…",
  "menu.squash": "壓縮為一個提交…",
  "menu.resetMixed": "重設分支到此（mixed）",
  "menu.resetHard": "重設分支到此（hard）",
  "menu.drop": "捨棄此提交",
  "menu.checkout": "簽出",
  "menu.mergeIntoParent": "將 {branch} 合併進…",
  "menu.rebaseOntoParent": "變基到 {branch}…",
  "menu.branchCurrent": "{branch}（目前）",
  "menu.checkoutTag": "標籤 {tag}",
  "menu.checkoutDetached": "此提交（{short}，分離 HEAD）",
  "menu.createBranchHere": "在此建立分支…",
  "menu.createBranchFrom": "從 {branch} 建立分支…",
  "menu.branchProps": "屬性…",
  "menu.checkoutRemote": "簽出…",
  "createBranch.title": "建立分支",
  "createBranch.from": "起點",
  "createBranch.name": "分支名稱",
  "createBranch.placeholder": "feature/my-branch",
  "remoteAdopt.title": "要追蹤這個遠端分支嗎？",
  "remoteAdopt.body":
    "本機分支 {branch} 沒有上游。要讓它追蹤 {remote} 並簽出嗎？",
  "remoteAdopt.confirm": "設定上游並簽出",
  "remotePull.title": "要拉取以同步嗎？",
  "remotePull.body": "{branch} 落後 {remote} {behind} 個提交，要現在拉取嗎？",
  "remotePull.confirm": "拉取",
  "remotePull.skip": "暫時不要",
  "notice.remoteInSync": "已簽出 {branch}，與 {remote} 同步。",
  "notice.remoteLocalAhead": "已簽出 {branch}，領先 {remote} {ahead} 個提交。",
  "notice.remoteDiverged":
    "已簽出 {branch}，與 {remote} 已分歧（領先 {ahead}、落後 {behind}）。請手動拉取以合併。",
  "notice.remoteUpstreamSet": "{branch} 現已追蹤 {remote}，並已簽出。",
  "notice.remotePullSkipped":
    "未拉取——{branch} 仍落後 {remote} {behind} 個提交。",
  "remoteCheckout.title": "簽出遠端分支",
  "remoteCheckout.body": "{name} 是遠端分支。要建立本機分支來處理嗎？",
  "remoteCheckout.localName": "本機分支名稱",
  "remoteCheckout.create": "建立並簽出",
  "remoteCheckout.detached": "以分離 HEAD 簽出",
  "checkoutChoice.title": "選擇要簽出的分支",
  "checkoutChoice.body": "有多個本機分支指向這個提交。",
  "op.revert.title": "還原提交",
  "op.revert.body": "建立一個新提交以還原「{subject}」。",
  "op.revert.confirm": "還原",
  "op.cherryPick.titleOne": "揀選提交",
  "op.cherryPick.titleMany": "揀選多個提交",
  "op.cherryPick.body": "將 {what} 套用到 {branch}。",
  "op.cherryPick.whatOne": "「{subject}」",
  "op.cherryPick.whatMany": "{n} 個提交",
  "op.cherryPick.confirm": "揀選",
  "op.reset.title": "重設（{mode}）",
  "op.reset.body": "將 {branch} 移到 {short}。{effect}",
  "op.reset.effectHard": "工作目錄的變更將被捨棄。",
  "op.reset.effectSoft": "變更會保留並維持已暫存狀態。",
  "op.reset.effectKeep": "變更會保留在工作目錄。",
  "op.reset.confirm": "重設",
  // graph drag tooltip (HEAD-crown reset gesture)
  "graph.resetTip.mixed": "reset --mixed · 保留變更（取消暫存）",
  "graph.resetTip.hard": "reset --hard · 捨棄所有變更",
  "graph.resetTip.soft": "reset --soft · 保留變更（維持暫存）",
  // graph drag tooltip (Shift-drag a commit selection onto a commit)
  "graph.rebaseTip": "將 {branch} 變基到 {short}",
  "graph.cherryPickTip": "將 {n} 個提交揀選到 {short} 的新分支",
  "graph.backToTop": "回到頂端",
  "op.drop.title": "捨棄提交",
  "op.drop.body": "從歷史中移除「{subject}」，之後的提交會被重寫。",
  "op.drop.confirm": "捨棄",
  "op.reword.title": "修改提交訊息",
  "op.reword.body": "在下方編輯訊息，之後的提交會被重寫。",
  "op.reword.confirm": "儲存訊息",
  "op.squash.title": "壓縮提交",
  "op.squash.body": "以下方訊息將 {n} 個提交合成一個，之後的提交會被重寫。",
  "op.squash.confirm": "壓縮",
  "op.purgeFile.title": "從歷史紀錄移除檔案",
  "op.purgeFile.body":
    "從「{subject}」及此分支之後的每個提交中移除「{path}」。這些提交都會被重寫。",
  "op.purgeFile.confirm": "移除檔案",
  "op.addFile.title": "將檔案新增到提交",
  "op.addFile.body":
    "將「{path}」加入「{subject}」及此分支之後的每個提交。這些提交都會被重寫。",
  "op.addFile.confirm": "新增檔案",
  "op.merge.title": "合併分支",
  "op.merge.body": "將 {source} 合併進 {branch}（可快轉時快轉）。",
  "op.merge.confirm": "合併",
  "op.mergeBranches.body": "將 {source} 合併進 {target}（可快轉時快轉）。",
  "op.mergeBranches.bodyCheckout":
    "先簽出 {target}，再將 {source} 合併進去（可快轉時快轉）。",
  "op.rebase.title": "變基分支",
  "op.rebase.body": "將 {branch} 的提交重放到 {onto}。這會重寫那些提交。",
  "op.rebase.confirm": "變基",
  "op.rebaseBranch.body": "將 {branch} 的提交重放到 {onto}。這會重寫那些提交。",
  "op.rebaseBranch.bodyCheckout":
    "將 {branch} 的提交重放到 {onto}。目前的分支與工作目錄維持不變。這會重寫那些提交。",
  "op.cherryPickNewBranch.title": "揀選到新分支",
  "op.cherryPickNewBranch.bodyOne":
    "在 {short} 建立新分支，並將 1 個提交揀選到其上。",
  "op.cherryPickNewBranch.bodyMany":
    "在 {short} 建立新分支，並將 {n} 個提交揀選到其上。",
  "op.cherryPickNewBranch.confirm": "揀選",
  "op.removeBranch.title": "移除分支",
  "op.removeBranch.body":
    "刪除分支「{name}」。只存在於此分支的提交將無法再被存取。",
  "op.removeBranch.confirm": "移除分支",
  "op.forcePush.title": "強制推送",
  "op.forcePush.body":
    "用你的本機歷史覆寫遠端分支。遠端上有、但你本機沒有的提交將會遺失。",
  "op.forcePush.confirm": "強制推送",
  "resolve.banner":
    "套用 {short} 時發生衝突（{branch} 上的 {op}）。請解決並暫存每個衝突檔案，再按「繼續」。",
  "resolve.continue": "繼續",
  "resolve.abort": "中止",
  "resolve.stageAllFirst": "請先暫存所有衝突檔案，才能繼續。",
  "resolve.abortConfirm.title": "要中止這個暫停的操作嗎？",
  "resolve.abortConfirm.body":
    "所有內容會還原到操作開始前的狀態，你的衝突解決結果將被捨棄。",
  "resolve.abortConfirm.confirm": "中止",
  "resolve.bannerExternal":
    "在 ADGitter 之外啟動的 {op} 正在進行中（{branch} 上的 {short}）— 請完成後繼續，或中止。",
  "resolve.stashedNote":
    "你尚未提交的變更已自動存入 stash，繼續或中止後會還原。",
  "resolve.forceDiscard": "強制捨棄暫停狀態",
  "resolve.forceDiscardConfirm.title": "要強制捨棄暫停狀態嗎？",
  "resolve.forceDiscardConfirm.body":
    "強制捨棄會讓一切回到操作開始前的狀態，包含你尚未提交的變更。你在解決衝突期間所做的編輯將會遺失。僅在中止一再失敗時使用。",
  "resolve.forceDiscardConfirm.confirm": "強制捨棄",
  "resolve.stashHint":
    "你的變更已存放在 stash（{oid}）。請執行 `git stash pop` 還原。",
  "resolve.finishedWarning": "{op} 已完成，但：{message}",
  "notice.pauseDiscarded": "已捨棄暫停狀態。",
  "notice.forceAborted":
    "已回到 {branch} 上 {op} 開始前的狀態；你尚未提交的變更已還原。",
  "resolve.forceDiscardWarning": "強制捨棄完成，但有問題：{warnings}",
  "branch.head": "HEAD",
  "notice.undid": "已復原 {op}",
  "notice.nothingToUndo": "沒有可復原的項目",
  "notice.pulled": "已從上游拉取",
  "notice.pushed": "已推送到上游",
  "notice.forcePushed": "已強制推送到上游",
  "notice.dryRunPush": "試跑 — 略過推送",
  "notice.dryRunPull": "試跑 — 略過拉取",
  "notice.commitInFiles": "請在「變更的檔案」面板暫存並提交你的變更。",
  "notice.reset": "已重設（{mode}）至 {short}。",
  "notice.purged": "已從歷史紀錄移除 {path}。",
  "notice.addedFile": "已將 {path} 新增到歷史紀錄。",
  "notice.squashed": "已將 {n} 個提交壓縮成一個。",
  "notice.resolved": "衝突已解決 — {op} 已完成。",
  "notice.opAborted": "已中止操作 — 已還原先前狀態。",
  "notice.remapSkipped":
    "歷史已改寫。下列分支有衝突，未自動變基：{branches}。請手動變基。",
  "notice.branchCreated": "已建立分支 {name}。",
  "notice.detachedAt": "已簽出 {short}（分離 HEAD）。",
  "notice.openFailed": "無法開啟 {name}。要從最近項目移除嗎？",
  "notice.remoteCheckedOut": "已建立並簽出 {branch}，並追蹤該遠端分支。",
  "notice.detachedCheckedOut": "已簽出 {name}（分離 HEAD）。",
  "settings.general": "一般",
  "settings.shortcut": "快捷鍵",
  "settings.issuePanel": "議題面板",
  "settings.account": "帳號",
  "settings.personalize": "個人化",
  "settings.themes": "主題",
  "settings.plan": "方案",
  "settings.logAnytime": "Log Anytime",
  "settings.devices": "裝置",
  "settings.scopeRepo": "儲存於此儲存庫",
  "settings.scopeGlobalFallback": "未開啟儲存庫，正在編輯應用程式預設值",
  "themeStore.lede": "主題一次購買，永久擁有，適用任何方案。",
  "themeStore.refresh": "重新整理已購項目",
  "themeStore.apply": "套用",
  "themeStore.applied": "已套用",
  "themeStore.buy": "購買 ${price}",
  "themeStore.notForSale": "尚未開放購買",
  "themeStore.notForSale.hint": "此主題目前尚未開放購買，請稍後再試。",
  "themeStore.downloading": "下載中…",
  "themeStore.update": "更新",
  "themeStore.updating": "更新中…",
  "themeStore.updateAvailable": "有更新",
  "themeStore.error.offline": "無法下載此主題，請檢查網路連線後再試一次。",
  "themeStore.error.signIn": "請先登入才能下載此主題。",
  "themeStore.error.notOwned":
    "你尚未購買此主題。如果已購買，請按「重新整理已購項目」。",
  "themeStore.error.notFound": "此主題已不再提供。",
  "themeStore.error.rejected": "此主題未通過安全檢查，未安裝。",
  "checkout.signingIn": "等待登入完成…",
  "checkout.signInCancelled": "已取消登入 — 未購買任何項目。",
  "checkout.signInTimedOut": "登入逾時 — 未購買任何項目。",
  "checkout.signInFailed": "無法完成登入 — 未購買任何項目。",
  "checkout.signInUnavailable": "目前無法登入，請稍後再試。",
  "checkout.unavailable": "目前無法結帳，請稍後再試。",
  "checkoutReturn.processing": "正在完成購買…",
  "checkoutReturn.unlockedTheme": "購買完成，主題已可套用。",
  "checkoutReturn.unlocked": "購買完成 — 帳號權益已更新。",
  "checkoutReturn.pending":
    "付款仍在確認中，確認後即會解鎖。請過幾分鐘再按「再檢查一次」。",
  "checkoutReturn.signInNeeded": "請先登入以完成解鎖購買的項目。",
  "checkoutReturn.checkAgain": "再檢查一次",
  "account.signedOut": "登入以管理帳號並解鎖付費功能。",
  "account.signIn": "登入",
  "account.signingIn": "登入中…",
  "account.cancelSignIn": "取消",
  "account.signingInHint": "請在瀏覽器完成登入，完成後會自動回到這裡。",
  "account.signOut": "登出",
  "account.signOutConfirm.title": "要在這台裝置登出嗎？",
  "account.signOutConfirm.body":
    "登出後，這台裝置將無法使用付費功能與已購買的主題，重新登入即可恢復。",
  "account.signOutConfirm.bodyOffline":
    "目前離線。登出後，這台裝置將無法使用付費功能與已購買的主題，且恢復連線前無法重新登入。",
  "account.signOutIncomplete":
    "已登出，但無法移除這台裝置上的授權。請重新啟動 ADGitter 以完成登出。",
  "account.name": "名稱",
  "account.email": "電子郵件",
  "account.username": "使用者名稱",
  "account.manageHint": "會在瀏覽器中開啟。",
  "account.emailCommitDefault":
    "僅在未設定 Git user.email 時作為提交作者的電子郵件。",
  "account.manageAccount": "管理帳號",
  "account.password": "密碼與安全性",
  "account.mfa": "兩步驟驗證",
  "account.comingSoon": "即將推出",
  "account.mfaNotConfigured": "目前尚未提供兩步驟驗證。",
  "account.organization": "組織",
  "account.payment": "付款方式",
  "plan.currentBadge": "目前",
  "plan.upgrade": "升級",
  "plan.refresh": "重新整理方案",
  "adGate.title": "免費版由廣告支持",
  "adGate.body":
    "免費版會在視窗底部顯示一則廣告，廣告收入用於支持 ADGitter 的開發。改用付費方案即可移除廣告。",
  "adGate.data":
    "廣告由 Carbon Ads 提供；顯示廣告時，Carbon Ads 會收到你的 IP 位址和瀏覽器資訊。",
  "adGate.privacy": "隱私權政策",
  "adGate.accept": "接受廣告，繼續免費使用",
  "adGate.buy": "改用付費方案",
  "adGate.signIn": "已購買？登入",
  "adGate.decline": "不接受廣告",
  "ad.label": "廣告",
  "ad.fallback":
    "這個廣告版位讓 ADGitter 免費版得以持續。改用付費方案即可移除。",
  "ad.remove": "移除廣告",
  "ad.house.support.title": "喜歡 ADGitter 嗎？",
  "ad.house.support.body":
    "改用付費方案即可移除這個橫幅，也能支持我們持續改進。",
  "ad.house.plans": "查看方案",
  "ad.house.themes.title": "幫你的圖表換個樣子",
  "ad.house.themes.body": "到設定裡更換圖表主題，內建主題都是免費的。",
  "ad.house.themes.cta": "選擇主題",
  "crashConsent.label": "錯誤報告",
  "crashConsent.message":
    "要傳送當機與錯誤報告協助我們修正問題嗎？報告透過 Sentry 傳送，會移除電子郵件與檔案路徑，且不含你的程式碼。可在「設定 → 隱私」更改。",
  "crashConsent.allow": "允許",
  "crashConsent.deny": "不用了",
  "settings.privacy": "隱私",
  "privacy.crashReports": "傳送當機與錯誤報告（Sentry）",
  "privacy.crashReportsHint":
    "會先移除 email 和檔案路徑，不含程式碼或差異內容。",
  "privacy.ads": "免費版廣告（Carbon Ads）",
  "privacy.adsPaid": "付費方案不顯示廣告，也不載入任何廣告程式。",
  "privacy.adsWithdrawPay":
    "你已同意顯示廣告。撤回後，需重新同意或改用付費方案才能繼續使用 ADGitter。",
  "privacy.adsWithdrawFree": "你已同意顯示廣告。撤回後廣告會停止顯示。",
  "privacy.adsNotGiven": "目前未同意顯示廣告，不會載入廣告。",
  "privacy.adsWithdraw": "撤回同意",
  "trial.offer": "免費試用 {plan} {days} 天",
  "trial.note":
    "不需信用卡。試用結束後會回到免費方案。每台電腦與每個帳號限試用一次。",
  "trial.start": "開始免費試用",
  "trial.starting": "正在開始…",
  "trial.active": "{plan} 試用中，到 {date} 結束。",
  "trial.ended": "你的 {plan} 試用已於 {date} 結束。",
  "trial.used": "這台電腦或這個帳號已經使用過免費試用。",
  "trial.failed": "無法開始試用，請稍後再試。",
  "trial.badge": "試用中",
  "trial.buy": "購買 {plan}",
  "trial.activeDays": "{plan} 試用中，剩 {n} 天（到 {date} 結束）。",
  "trial.activeLastDay": "{plan} 試用中，最後一天（到 {date} 結束）。",
  "trial.expiring": "你的 {plan} 試用還剩 {n} 天。",
  "trial.expiringLastDay": "你的 {plan} 試用將在 24 小時內結束。",
  "trial.endedNotice": "你的 {plan} 試用已結束，已回到免費方案。",
  "plan.feature": "功能",
  "plan.free": "免費",
  "plan.basic": "Basic",
  "plan.advance": "Advance",
  "plan.enterprise": "Enterprise",
  "plan.team": "Team",
  "plan.interval.label": "計費週期",
  "plan.interval.month": "月繳",
  "plan.interval.year": "年繳省一個月",
  "plan.feat.noAd": "移除廣告",
  "plan.feat.applyTheme": "套用自訂主題",
  "plan.feat.logBackground": "Log Anytime 背景執行 + 定期快照整合",
  "plan.feat.tickets": "優先支援工單",
  "plan.feat.multiWindow": "多視窗",
  "plan.feat.seats": "團隊席次",
  "plan.feat.devices": "同時登入裝置",
  "plan.seatsAddOn": "{seats}（可加購）",
  "plan.moreSeats": "需要 20 席以上？請來電洽詢。",
  "deviceSeat.limitTitle": "已達裝置上限",
  "deviceSeat.limitBody":
    "此帳號的裝置數已達上限。按「確定」會登出最舊的裝置、改在這台使用；按「取消」則這台裝置維持登出。",
  "deviceSeat.signedOut":
    "這台裝置已登出：你的帳號正在其他裝置使用。重新登入即可在這裡繼續使用。",
  "devices.usage": "{used} / {max} 台裝置",
  "devices.thisDevice": "此裝置",
  "devices.remove": "移除",
  "devices.lastSeen": "上次使用 {when}",
  "devices.neverSeen": "從未使用",
  "devices.empty": "尚無裝置。登入以同步此裝置。",
  // webhooks & integrations
  "webhook.provider.slack": "Slack",
  "webhook.provider.jira": "Jira",
  "webhook.provider.github": "GitHub",
  "webhook.provider.gitlab": "GitLab",
  "webhook.scope.send_notification": "傳送通知",
  "webhook.scope.commit": "提交",
  "webhook.scope.leave_comment": "留言",
  "webhook.scope.create_branch": "建立分支",
  "webhook.scope.rename_branch": "重新命名分支",
  "webhook.scope.delete_branch": "刪除分支",
  // external issue-provider binding
  "issueProvider.description":
    "為此儲存庫連接議題追蹤系統。在議題面板中的修改會同步回該系統。",
  "issueProvider.noRepo": "請先開啟儲存庫，才能連接議題追蹤系統。",
  "issueProvider.providerLabel": "供應商",
  "issueProvider.deploymentLabel": "部署方式",
  "issueProvider.deployment.cloud": "雲端",
  "issueProvider.deployment.selfHosted": "自架",
  "issueProvider.hostUrlLabel": "主機網址",
  "issueProvider.hostUrlPlaceholder": "https://…",
  "issueProvider.usernameLabel": "電子郵件",
  "issueProvider.usernamePlaceholder": "you@example.com",
  "issueProvider.tokenLabel": "存取權杖",
  "issueProvider.tokenPlaceholder": "貼上個人存取權杖",
  "issueProvider.scopeHint.github":
    "請使用具備「Issues: Read and write」權限的細粒度權杖。",
  "issueProvider.scopeHint.gitlab":
    "請使用具備「api」範圍的權杖（唯讀可用「read_api」）。",
  "issueProvider.scopeHint.jira":
    "該權杖帳號需在目標專案擁有「Edit issues」權限。",
  "issueProvider.scopeHint.asana": "個人存取權杖會繼承你 Asana 帳號的權限。",
  "issueProvider.openTokenPage": "在哪裡可以取得權杖？",
  "issueProvider.scopeLabel": "範圍",
  "issueProvider.scopePlaceholder": "選擇儲存庫／專案…",
  "issueProvider.loadingContainers": "正在載入可用專案…",
  "issueProvider.connect": "連線",
  "issueProvider.connecting": "連線中…",
  "issueProvider.disconnect": "中斷連線",
  "issueProvider.invalidToken": "存取權杖無效，請檢查權杖及其權限。",
  "issueProvider.errHostRequired": "此供應商需要填寫主機網址。",
  "issueProvider.errEmailRequired": "Jira Cloud 需要填寫電子郵件。",
  "issueProvider.errVerifyFailed": "無法驗證存取權杖。",
  "issueProvider.switchHint": "連接後會取代此儲存庫目前連接的追蹤系統。",
  "issueProvider.boundTo": "已連接至 {provider}",
  "issueProvider.state.disconnected": "未連線",
  "issueProvider.state.connected": "已連線",
  "issueProvider.state.error": "錯誤",
  "issueProvider.provider.jira": "Jira",
  "issueProvider.provider.asana": "Asana",
  "issueProvider.provider.gitlab": "GitLab",
  "issueProvider.provider.github": "GitHub",
  "issueProvider.credentialSaved": "已儲存存取權杖 {masked}",
  "issueProvider.credentialSavedHint": "已存入系統鑰匙圈。",
  "issueProvider.replaceToken": "更換",
  "issueProvider.cancelReplace": "保留已儲存的權杖",
  "issueProvider.reconnecting": "正在使用已儲存的權杖重新連線…",
  "issueProvider.errCredentialRejected":
    "已儲存的權杖遭拒絕，可能已過期或被撤銷。請按「更換」並貼上新的權杖。",
  "issueProvider.errReconnectOffline":
    "無法連上服務商，已儲存的權杖仍會保留。恢復連線後再試一次。",
  "issueProvider.errTokenNotSaved":
    "已連線，但權杖無法存入系統鑰匙圈，下次需重新輸入。",
  "issueProvider.scopeFilterPlaceholder": "輸入以篩選…",
  "issueProvider.scopeNoMatches": "沒有符合的專案",
  "issueOAuth.method.label": "連線方式",
  "issueOAuth.method.oauth": "以 {provider} 登入（OAuth）",
  "issueOAuth.method.pat": "存取權杖（PAT）",
  "issueOAuth.clientId.label": "OAuth 應用程式 Client ID",
  "issueOAuth.clientId.placeholder": "Client ID（選填）",
  "issueOAuth.clientId.hint":
    "自架版：在你的伺服器註冊 OAuth 應用程式，貼上它的 Client ID 即可用 OAuth 登入。留空則使用存取權杖。",
  "issueOAuth.accounts.title": "已連線的帳號",
  "issueOAuth.accounts.none": "尚未連線任何 {provider} 帳號。",
  "issueOAuth.accounts.scopes": "權限範圍：{scopes}",
  "issueOAuth.accounts.sharedWith": "另有 {count} 個專案也使用",
  "issueOAuth.accounts.use": "使用",
  "issueOAuth.accounts.inUse": "使用中",
  "issueOAuth.status.connected": "已連線",
  "issueOAuth.status.needsReconnect": "需要重新連線",
  "issueOAuth.connect": "連線 {provider}",
  "issueOAuth.connectAnother": "連線其他帳號",
  "issueOAuth.reconnect": "重新連線",
  "issueOAuth.disconnectAccount": "中斷帳號連線",
  "issueOAuth.disconnect.confirm":
    "要中斷 {account} 的連線嗎？ADGitter 會忘記這個登入。",
  "issueOAuth.disconnect.affects": "下列專案也使用這個帳號，之後需要重新登入：",
  "issueOAuth.disconnect.revokeManual":
    "ADGitter 無法在 {provider} 撤銷授權。若要完全移除，請到你的 {provider} 帳號設定撤銷 ADGitter。",
  "issueOAuth.flow.deviceTitle": "到 {provider} 輸入這組代碼",
  "issueOAuth.flow.deviceHelp": "複製代碼，再開啟頁面貼上。",
  "issueOAuth.flow.copyOpen": "複製並開啟",
  "issueOAuth.flow.copied": "已複製代碼",
  "issueOAuth.flow.browserTitle": "等待授權中",
  "issueOAuth.flow.browserHelp":
    "請在瀏覽器完成 {provider} 登入，這裡會自動更新。",
  "issueOAuth.flow.reopen": "重新開啟瀏覽器",
  "issueOAuth.flow.waiting": "等待授權中…",
  "issueOAuth.flow.expired": "代碼已過期，請重新開始。",
  "issueOAuth.boundVia": "登入帳號",
  "issueOAuth.issue.reconnect": "與 {provider} 的連線已失效，請重新連線。",
  "issueOAuth.issue.permission":
    "{provider} 拒絕了存取。可能是組織管理員尚未核准 ADGitter，也可能是這個帳號看不到你選的儲存庫或專案。請兩者都確認，或改用存取權杖。",
  "issueOAuth.issue.generic": "無法以 {provider} 登入，請再試一次。",
  "issueOAuth.usePatInstead": "改用存取權杖",
  "issueOAuth.siteInaccessible":
    "這個帳號無法存取 {site}。請連線有權限的帳號，或檢查站台網址。",
  "issueOAuth.privacy":
    "Jira 與 Asana 的登入會讓權杖短暫經過 ADGitter 的伺服器，只用於換發，伺服器不會保存。",
  "error.OAUTH_NOT_CONFIGURED": "此版本無法使用 OAuth 登入，請改用存取權杖。",
  "issue.empty.needsReconnect":
    "這個儲存庫議題追蹤系統的登入已失效。請到 [[設定 → 議題面板]] 重新連線。",
  "issue.empty.siteInaccessible":
    "已連線的帳號無法存取這個儲存庫的 Jira 站台。請到 [[設定 → 議題面板]] 連線其他帳號。",
  "issue.empty.permissionDenied":
    "議題追蹤系統拒絕了存取。可能是組織管理員尚未核准 ADGitter，也可能是這個帳號看不到這個儲存庫的議題——請確認該儲存庫有開啟議題功能。也可以到 [[設定 → 議題面板]] 改用存取權杖。",
  "firstUse.issue.oauth.intro":
    "以 {provider} 登入，不必建立權杖。開啟 設定 → 議題面板 並選擇 OAuth。下方的權杖步驟適用於 OAuth 被擋下的情況，以及自架伺服器。",
  // new token dialog
  "error.REPO_NOT_FOUND": "找不到儲存庫",
  "error.INVALID_PATH": "無效的路徑",
  "error.GIT_ERROR": "Git 錯誤",
  "error.IO_ERROR": "檔案系統錯誤",
  "error.INTERNAL_ERROR": "發生錯誤",
  "error.FEATURE_LOCKED": "此功能需要付費方案",
  "error.LICENSE_DEVICE_MISMATCH":
    "此授權登記在另一台裝置。重新登入即可在此裝置使用。",
  "error.LICENSE_EXPIRED": "授權已過期，續訂後即可繼續使用付費功能。",
  "error.NOT_SIGNED_IN": "登入後才能繼續",
  "error.NO_SUBSCRIPTION": "找不到訂閱",
  "error.CONFLICT": "衝突",
  "error.OPERATION_IN_PROGRESS": "請先完成或中止進行中的 {op}",
  "error.UNTRACKED_WOULD_BE_OVERWRITTEN":
    "未追蹤的檔案會被覆寫：{paths}。請移動、刪除或提交它們後重試。",
  "error.REMOTE_UPSTREAM_MISMATCH": "該本機分支追蹤的是另一個遠端分支",
  "error.MERGE_COMMIT_IN_RANGE": "無法跨越合併提交改寫歷史",
  "error.INVALID_OPERATION": "無法執行此操作",
  "error.PUSH_REJECTED": "遠端拒絕了推送——請先拉取遠端的新提交，再重新推送",
  "error.AUTH_REQUIRED":
    "此遠端需要驗證。請在「設定 → 一般 → 存取權杖」（或複製對話框）填入存取權杖，或設定 SSH 金鑰。",
  "error.AUTH_FAILED":
    "遠端拒絕了你的憑證。請確認存取權杖正確、未過期且具備所需權限範圍，或確認 SSH 金鑰已在主機上註冊。",
  "error.PERMISSION_DENIED":
    "沒有此遠端的權限——請確認存取權杖可以寫入這個儲存庫",
  "error.REMOTE_NOT_FOUND":
    "找不到遠端儲存庫——請檢查遠端 URL（權杖無權讀取的私人儲存庫也會顯示此訊息）",
  "error.NETWORK_ERROR":
    "無法連線到遠端——請檢查網路連線、Proxy 或 VPN 後再試一次",
  "error.LOCKED":
    "另一個 Git 程序正在使用此儲存庫——請等它完成（或移除殘留的 .lock 檔）後再試一次",
  "error.UNCOMMITTED_CHANGES":
    "你有尚未提交的變更，此操作會覆寫它們。請先提交或暫存（stash），然後再試一次。",
  "error.ALREADY_EXISTS": "此名稱已存在",
  "error.INVALID_NAME": "名稱無效",
  "error.FILE_ACCESS_DENIED": "沒有本機檔案的存取權限——請檢查資料夾權限",
  "error.FILE_NOT_FOUND": "找不到檔案或資料夾",
  "error.DISK_FULL": "磁碟空間已滿。請釋出空間後再試一次。",
  "error.TRACKER_AUTH":
    "議題追蹤系統拒絕了存取權杖。請到「設定 → 議題面板」檢查。",
  "error.TRACKER_RATE_LIMIT": "議題追蹤系統目前限制請求頻率。請稍後再試。",
  "error.conflict": "{short} 與目標衝突，請解決衝突或復原此操作。",
  "toolbar.issues": "議題",
  "issue.search": "搜尋議題…",
  "issue.backToList": "回到議題列表",
  "issue.overflow": "更多動作",
  "issue.refresh": "從供應商重新整理",
  "issue.lockedUpsell": "議題追蹤需要 Advance 方案。",
  "issue.boundBranch": "綁定分支",
  "issue.linkedBranches": "已連結的分支",
  "issue.empty.title": "議題",
  "issue.empty.pick": "請選擇要開啟的議題。",
  "issue.empty.none": "此專案目前沒有議題。",
  "issue.empty.projectsFailed": "無法載入專案。",
  "issue.empty.retryProjects": "重試",
  "issue.empty.pickProject": "選擇專案以查看議題。",
  "issue.empty.noMatch": "沒有符合搜尋條件的議題。",
  "issue.empty.unbound":
    "這個儲存庫尚未連接議題追蹤系統。請到 [[設定 → 議題面板]] 連接一個。",
  "issue.empty.credentialMissing":
    "找不到這個儲存庫議題追蹤系統的存取權杖。請到 [[設定 → 議題面板]] 重新輸入。",
  "issue.empty.loadFailed":
    "無法載入議題。請檢查網路連線，或到 [[設定 → 議題面板]] 檢查權杖。",
  "issue.hoursUnit": "小時",
  "issue.status.created": "已建立",
  "issue.status.in_progress": "進行中",
  "issue.status.done": "已完成",
  "issue.status.rejected": "已拒絕",
  "issue.field.project": "專案",
  "issue.field.status": "狀態",
  "issue.field.labels": "標籤",
  "issue.field.assignee": "指派",
  "issue.field.due": "到期",
  "issue.field.milestone": "里程碑",
  "issue.field.spend": "已花費",
  "issue.field.cost": "預估",
  "issue.dueStart": "開始",
  "issue.dueEnd": "結束",
  "issue.dueInvalid": "開始日期必須早於或等於結束日期。",
  "issue.noAssignee": "未指派",
  "issue.noMilestone": "無里程碑",
  "issue.noProject": "無專案",
  "issue.addLabel": "新增標籤",
  "issue.spendLockedHint": "進行中時可編輯",
  "issue.field.unsupportedHint": "此追蹤系統不支援：{reason}",
  "issue.field.caveatHint": "注意：{reason}",
  "issue.field.caveatDestructive": "警告 — 這會刪除資料：{reason}",
  "issue.error.saveFailed": "無法儲存變更，已還原：{reason}",
  "issue.error.refreshFailed": "無法重新整理此議題：{reason}",
  "issue.error.actionFailed": "操作未完全完成：{reason}",
  "issue.action.new": "新增…",
  "issue.action.reject": "拒絕",
  "issue.action.start": "開始",
  "issue.action.startNewBranch": "建立分支並開始",
  "issue.action.startJustGo": "不建立分支，直接開始",
  "issue.action.withdraw": "撤回",
  "issue.action.done": "完成",
  "issue.action.doneUpdateSpent": "記錄花費時間並結束",
  "issue.action.doneJustClose": "結束（不記錄時間）",
  "issue.action.reopen": "重新開啟",
  "issue.rejectedReason": "已拒絕：{reason}",
  "issue.comments.title": "留言",
  "issue.comments.empty": "尚無留言。",
  "issue.comments.placeholder": "撰寫留言…",
  "issue.comments.mentionUsers": "成員",
  "issue.comments.mentionIssues": "議題",
  "issue.comments.mentionNone": "沒有符合的項目",
  "issue.comments.send": "送出",
  "issue.composer.title": "建立分支並開始",
  "issue.composer.type": "類型",
  "issue.composer.desc": "簡短描述",
  "issue.composer.preview": "分支名稱",
  "issue.composer.confirm": "建立並簽出",
  "issue.composer.invalid": "請輸入描述以產生分支名稱。",
  "issue.reject.title": "拒絕議題",
  "issue.reject.prompt": "請輸入原因，原因會儲存在議題上。",
  "issue.reject.placeholder": "原因…",
  "issue.reject.confirm": "拒絕",
  "issue.reject.required": "必須填寫原因。",
  "issue.new.title": "新增議題",
  "issue.new.titleField": "標題",
  "issue.new.project": "專案",
  "issue.new.labels": "標籤（以逗號分隔）",
  "issue.new.projectFixed": "由供應商決定——議題屬於這個儲存庫。",
  "issue.new.labelsPick": "快速選取",
  "issue.new.labelsNone": "這個儲存庫還沒有標籤。",
  "issue.new.description": "描述",
  "issue.new.descriptionHint": "支援 Markdown —— @ 可提及成員，# 可連結議題",
  "issue.new.confirm": "建立",
  // create MR / issue from a commit
  "integration.createMr": "建立合併請求",
  "integration.createIssue": "建立議題",
  "integration.noToken":
    "如要建立合併請求或議題，請在「設定 → 一般」設定 HTTPS 遠端網址與存取權杖。",
  "integration.composeMr": "新增合併請求",
  "integration.composeIssue": "新增議題",
  "integration.titleField": "標題",
  "integration.target": "供應商",
  "integration.targetBranch": "目標分支",
  "integration.creating": "建立中…",
  "integration.created": "已建立：",
  "integration.authError": "驗證失敗，請檢查「設定 → 一般」中的存取權杖。",
  "integration.failed": "請求失敗，請再試一次。",
  // --- i18n audit: previously-hardcoded UI strings ---
  "branchEdit.title": "編輯分支",
  "search.scopeLabel": "搜尋範圍",
  "graph.commitLabel": "選取或拖曳提交 {sha}",
  "graph.commitHint": "點擊選取 · 拖曳到分支/提交以揀選或重新排序",
  "graph.mergeHint": "拖曳到另一個分支頂端以合併",
  "graph.crownHint":
    "點擊選取 HEAD · 拖曳到提交以重設（Shift = 硬重設，{mod} = 軟重設）",
  "graph.crownLabel": "選取或移動 HEAD",
  "graph.newCommit": "新增提交",
  "menu.dismiss": "關閉選單",
  "colorPicker.sv": "飽和度與明度",
  "colorPicker.hue": "色相",
  "colorPicker.hex": "十六進位",
  "clone.title": "複製儲存庫",
  "diff.close": "關閉差異",
  "diff.title": "檔案差異",
  "branchesPanel.filter": "篩選",
  "branchesPanel.localHint": "點擊選取，雙擊以簽出 {name}",
  "branchesPanel.cannotDeleteCurrent": "無法刪除目前的分支",
  "branchesPanel.delete": "刪除",
  "branchesPanel.remoteHint": "雙擊或右鍵以簽出 {name}",
  "branchesPanel.remoteTag": "遠端",
  "branchesPanel.deleteTag": "刪除標籤",
  "branchesPanel.newTagPlaceholder": "在 HEAD 新增標籤",
  "branchesPanel.branchesHeading": "分支",
  "branchesPanel.tagsHeading": "標籤",
  "themeStore.previewSubject": "提交主旨",
  // 導覽教學 — 步驟文案
  "tutorial.hint.info": "按「下一步」繼續。",
  "tutorial.hint.busy": "準備中…",
  "tutorial.welcome.title": "歡迎使用 ADGitter",
  "tutorial.welcome.body":
    "在提交(Commit)圖上用拖曳完成合併(Merge)、變基(Rebase)、揀選(Cherry-pick)與重設(Reset)。導覽使用練習儲存庫，不會影響你的專案。",
  "tutorial.choose.title": "要參加導覽嗎？",
  "tutorial.choose.body":
    "在練習儲存庫上學習每個手勢（約 10 分鐘），或略過並直接使用 ADGitter。之後可從帳號選單重新播放。",
  "tutorial.createDemo.title": "建立練習儲存庫",
  "tutorial.createDemo.body":
    "ADGitter 會在應用程式資料夾內建立一個小型示範儲存庫，不會影響你的儲存庫與帳號。按「建立示範」開始。",
  "tutorial.createDemo.hint": "按「建立示範」繼續。",
  "tutorial.createDemo.primary": "建立示範",
  "tutorial.tourGraph.title": "讀懂提交(Commit)圖",
  "tutorial.tourGraph.body":
    "每一列是一個提交(Commit)，最新的在最上方。彩色泳道顯示分支(Branch)的分岔與合併。這個儲存庫已有一條合併回來的側分支和一個標記的發行版本。",
  "tutorial.tourCommit.title": "提交(Commit)",
  "tutorial.tourCommit.body":
    "每個圓點代表一個提交(Commit)。兩條泳道匯合處的提交就是合併(Merge)提交，例如「Merge branch 'docs/intro'」。點擊提交即可選取並查看詳細資料。",
  "tutorial.tourBranch.title": "分支(Branch)標籤",
  "tutorial.tourBranch.body":
    "提交(Commit)旁的彩色標籤就是分支(Branch)。點擊可選取分支，雙擊可簽出(Checkout)，拖到目前所在的分支上即可合併(Merge)。小小的 v0.0.1 是標籤(Tag)。",
  "tutorial.tourHead.title": "HEAD 皇冠",
  "tutorial.tourHead.body":
    "皇冠標示 HEAD，也就是你目前所在的提交(Commit)。把它拖到較舊的提交上，即可將分支(Branch)重設(Reset)到該提交。",
  "tutorial.tourHandle.title": "合併(Merge)把手",
  "tutorial.tourHandle.body":
    "將滑鼠移到分支(Branch)最新的提交上，會出現圓形把手。把把手拖到另一個分支的最新提交上，即可合併(Merge)兩者。",
  "tutorial.firstCommit.title": "完成第一次提交(Commit)",
  "tutorial.firstCommit.body":
    "ADGitter 已在示範儲存庫加入幾個新檔案。開啟「變更的檔案」面板，將滑鼠移到每個檔案上，按下它的「+」按鈕來暫存(Stage)，再輸入訊息並提交(Commit)。",
  "tutorial.firstCommit.hint":
    "將滑鼠移到檔案上，按下它的「+」按鈕暫存(Stage)，然後提交(Commit)。",
  "tutorial.seedHistory.title": "更豐富的歷史",
  "tutorial.seedHistory.body":
    "ADGitter 已加入更多提交(Commit)、三個分支(Branch)和兩個標籤(Tag)供你練習。瀏覽一下，再按「下一步」。",
  "tutorial.selectCommit.title": "選取提交(Commit)",
  "tutorial.selectCommit.body":
    "點擊提交(Commit)即可選取並開啟詳細資料。大多數手勢都從選取開始。",
  "tutorial.selectCommit.hint": "在圖上點擊一個提交(Commit)。",
  "tutorial.selectMany.title": "選取多個提交(Commit)",
  "tutorial.selectMany.body":
    "從空白處拖曳出方框，框住兩個以上的提交(Commit)；或按住 {mod} 再點擊提交。選取的提交會一起移動或複製。",
  "tutorial.selectMany.hint": "框選至少兩個提交(Commit)。",
  "tutorial.mergeDrag.title": "拖曳合併(Merge)",
  "tutorial.mergeDrag.body":
    "將滑鼠移到 feature/login 最新的提交(Commit)上，等圓形把手出現後拖到 main，再確認即可合併(Merge)。",
  "tutorial.mergeDrag.hint": "把 feature/login 上的圓形把手拖到 main。",
  "tutorial.branchSelect.title": "選取分支(Branch)",
  "tutorial.branchSelect.body":
    "點擊 feature/theme 標籤即可選取整個分支(Branch)，下一步會將它變基(Rebase)。",
  "tutorial.branchSelect.hint": "點擊 feature/theme 標籤。",
  "tutorial.rebase.title": "變基(Rebase)分支(Branch)",
  "tutorial.rebase.body":
    "把 feature/theme 拖到 main 上，將它的提交(Commit)重新套用在 main 之上，再確認即可。",
  "tutorial.rebase.hint": "把 feature/theme 拖到 main 標籤上。",
  "tutorial.cherryPick.title": "揀選(Cherry-pick)提交(Commit)",
  "tutorial.cherryPick.body":
    "點擊 experiment 分支(Branch)上的「Try faster render」提交(Commit)，按住 Alt（Mac 為 ⌥）把它拖到 main 標籤上。只有這個提交會被複製到 main。",
  "tutorial.cherryPick.hint":
    "按住 Alt，把「Try faster render」拖到 main 標籤上。",
  "tutorial.undo.title": "復原(Undo)上一個操作",
  "tutorial.undo.body":
    "按工具列上的「復原(Undo)」撤銷上一個操作（剛才的揀選(Cherry-pick)）。此操作無法重做。",
  "tutorial.undo.hint": "按工具列上的「復原(Undo)」按鈕。",
  "tutorial.reset.title": "用 HEAD 皇冠重設(Reset)",
  "tutorial.reset.body":
    "把 HEAD 皇冠拖到 main 上較舊的提交(Commit)，再確認。直接拖曳為 mixed 重設(Reset)；按住 Shift 為 hard（捨棄變更），按住 {mod} 為 soft。",
  "tutorial.reset.hint": "把皇冠拖到 main 上較舊的提交(Commit)。",
  "tutorial.undoReset.title": "復原(Undo)重設(Reset)",
  "tutorial.undoReset.body": "按「復原(Undo)」讓 main 回到原來的位置。",
  "tutorial.undoReset.hint": "按工具列上的「復原(Undo)」按鈕。",
  "tutorial.checkout.title": "簽出(Checkout)分支(Branch)",
  "tutorial.checkout.body":
    "雙擊 feature/theme 標籤即可切換(Checkout)到該分支(Branch)，皇冠會移到該分支。",
  "tutorial.checkout.hint": "雙擊 feature/theme 標籤。",
  "tutorial.openDetail.title": "開啟提交(Commit)詳細資料",
  "tutorial.openDetail.body":
    "點擊「Add config」提交(Commit)。詳細資料會列出變更的檔案，其中的 secrets.env 不該被提交。",
  "tutorial.openDetail.hint": "點擊「Add config」提交(Commit)。",
  "tutorial.purge.title": "從歷史紀錄移除檔案",
  "tutorial.purge.body":
    "在詳細資料面板中，將滑鼠移到 secrets.env 上，按下垃圾桶按鈕(「從歷史紀錄移除此檔案」)並確認。這個提交(Commit)及之後的提交都會被重寫。",
  "tutorial.purge.hint": "將滑鼠移到 secrets.env 上，按下它的垃圾桶按鈕。",
  "tutorial.addFile.title": "把檔案加入過去的提交(Commit)",
  "tutorial.addFile.body":
    "你的工作資料夾中已有安全的範本 secrets.example.env。在詳細資料面板按下「新增檔案」，從清單中選擇 secrets.example.env 並確認，它就會加入「Add config」提交(Commit)。",
  "tutorial.addFile.hint":
    "按下「新增檔案」，再從清單中選擇 secrets.example.env。",
  "tutorial.reword.title": "修正提交(Commit)訊息",
  "tutorial.reword.body":
    "提交(Commit)「Add drak theme」有個錯字。選取它，在詳細資料面板中選擇「編輯提交訊息」，改成「Add dark theme」。",
  "tutorial.reword.hint": "編輯「Add drak theme」的訊息。",
  "tutorial.pushRejected.title": "推送(Push)你的成果",
  "tutorial.pushRejected.body":
    "按「推送(Push)」。因為你改寫了遠端(Remote)上已有的歷史，推送會被拒絕。",
  "tutorial.pushRejected.hint": "按工具列上的「推送(Push)」。",
  "tutorial.forcePush.title": "強制推送(Force push)",
  "tutorial.forcePush.body":
    "強制推送(Force push)會以你的分支取代遠端(Remote)分支。開啟「更多推送選項」，選擇「強制推送」並確認。在共用分支上請謹慎使用。",
  "tutorial.forcePush.hint":
    "開啟推送(Push)選項，選擇「強制推送(Force push)」。",
  "tutorial.logIntro.title": "Log Anytime",
  "tutorial.logIntro.body":
    "ADGitter 開啟期間，Log Anytime 會將工作資料夾的快照存到專用分支(Branch)，避免尚未提交(Commit)的工作遺失。",
  "tutorial.logOn.title": "開啟 Log Anytime",
  "tutorial.logOn.body": "按工具列上的 Log Anytime。閃爍的紅點表示正在記錄。",
  "tutorial.logOn.hint": "按 Log Anytime 按鈕。",
  "tutorial.logSim.title": "快照出現了",
  "tutorial.logSim.body":
    "ADGitter 已加入幾個範例快照，顯示在圖上的 adgitter-log 分支(Branch)。",
  "tutorial.logOff.title": "再把它關掉",
  "tutorial.logOff.body": "再按一次 Log Anytime 按鈕即可停止記錄，紅點會消失。",
  "tutorial.logOff.hint": "再按一次 Log Anytime 按鈕。",
  "tutorial.theme.title": "挑選主題",
  "tutorial.theme.body":
    "開啟設定（齒輪圖示）→「個人化」，套用一個圖表主題後按「確定」。",
  "tutorial.theme.hint": "開啟設定，套用不同的主題，然後按「確定」。",
  "tutorial.issueBranch.title": "從議題建立分支(Branch)",
  "tutorial.issueBranch.body":
    "開啟「議題」面板，從議題建立分支(Branch)。ADGitter 會替你命名並連結分支。這些範例議題不會傳送到任何地方。",
  "tutorial.issueBranch.hint": "開啟「議題」，為某個議題建立分支(Branch)。",
  "tutorial.issueStatus.title": "讓議題保持最新",
  "tutorial.issueStatus.body":
    "不需離開 ADGitter 就能變更議題狀態，例如改為「進行中」。",
  "tutorial.issueStatus.hint": "在面板中變更議題的狀態。",
  "tutorial.finish.title": "全部完成",
  "tutorial.finish.body":
    "示範儲存庫即將被移除。接下來的簡短指南會說明如何開啟你的儲存庫、連接遠端(Remote)與建立存取權杖。",
  "tutorial.finish.primary": "開始使用 ADGitter",
};

// Other launch locales — filled incrementally; fall back to `en` for now.
export const catalogs: Record<Locale, Catalog> = {
  en,
  "zh-Hant": zhHant,
  "zh-Hans": zhHans,
  ja,
  ko,
  hi,
  de,
  fr,
};

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && v in catalogs;
}

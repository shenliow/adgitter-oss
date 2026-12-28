import type { Catalog } from "../messages";

// German (Deutsch) — full translation of the en source. Keys mirror `en`
// exactly; ${…} placeholders are preserved verbatim.
export const de: Catalog = {
  "common.cancel": "Abbrechen",
  "common.confirm": "Bestätigen",
  "common.ok": "OK",
  "common.create": "Erstellen",
  "common.reset": "Zurücksetzen",
  "common.dismiss": "Schließen",
  "topbar.repoFallback": "Repository",
  "topbar.searchScope": "dieses Projekt",
  "topbar.settings": "Einstellungen",
  "topbar.account": "Konto",
  "topbar.back": "Zurück zu den Repositories",
  "search.placeholder": "Commits, Branches, Tags durchsuchen…",
  "search.noResults": "Keine Treffer",
  "search.scope.commits": "Commits",
  "search.scope.message": "Nachricht",
  "search.scope.author": "Autor",
  "search.scope.hash": "Hash",
  "search.scope.time": "Zeit",
  "search.scope.branch": "Branch",
  "search.scope.tag": "Tag",
  "search.placeholder.commits": "Commits durchsuchen…",
  "search.placeholder.message": "Commit-Nachrichten durchsuchen…",
  "search.placeholder.author": "Nach Autorname oder E-Mail suchen…",
  "search.placeholder.hash": "Nach Commit-Hash suchen…",
  "search.placeholder.time":
    "Nach Datum suchen, z. B. 2026-08 oder 2026-08-19…",
  "search.placeholder.branch": "Branches durchsuchen…",
  "search.placeholder.tag": "Tags durchsuchen…",
  "logAnytime.enable": "Log Anytime aktivieren",
  "logAnytime.desc":
    "Solange ADGitter geöffnet ist, werden in festen Abständen Snapshots deines Arbeitsverzeichnisses auf einem eigenen Branch gespeichert.",
  "logAnytime.branch": "Log-Branch",
  "logAnytime.interval": "Snapshot alle",
  "logAnytime.minutes": "Minuten",
  "logAnytime.paidSection": "Hintergrund & Snapshot-Konsolidierung (Advance+)",
  "logAnytime.background": "Im Hintergrund ausführen",
  "logAnytime.periodicSquash": "Regelmäßige Snapshot-Konsolidierung",
  "logAnytime.autoPush": "Auto-Push",
  "logAnytime.backgroundAutoPush":
    "Beim Ausführen im Hintergrund automatisch pushen",
  "logAnytime.locked": "Erfordert den Advance-Plan",
  "logAnytime.compactNow": "Jetzt konsolidieren",
  "logAnytime.compacting": "Wird konsolidiert…",
  "logAnytime.compactDone": "Snapshots konsolidiert.",
  "logAnytime.compactNoop": "Nichts zu konsolidieren.",
  "logAnytime.compactFailed":
    "Snapshots konnten nicht konsolidiert werden. Versuche es später erneut.",
  "logAnytime.noRepo": "Öffne ein Repository, um Log Anytime zu konfigurieren.",
  "crash.title": "Etwas ist schiefgelaufen",
  "crash.body":
    "ADGitter ist auf einen unerwarteten Fehler gestoßen. Dein Repository ist nicht betroffen. Lade neu, um fortzufahren.",
  "crash.reported": "Ein Diagnosebericht wurde gesendet.",
  "crash.reload": "Neu laden",
  "crash.dismiss": "Schließen",
  "user.language": "Sprache",
  "user.upgrade": "Upgrade",
  "user.logout": "Abmelden",
  "user.replayTutorial": "Tutorial erneut ansehen",
  "user.signIn": "Anmelden",
  "user.signingIn": "Im Browser fortfahren…",
  "user.signedOut": "Nicht angemeldet",
  "user.signInUnavailable": "Anmeldung nicht verfügbar",
  "user.planCurrent": "Aktueller Plan: {plan}",
  "user.planTrialDays": "Aktueller Plan: {plan} (Test · noch {n} Tage)",
  "user.planTrialLastDay": "Aktueller Plan: {plan} (Test · letzter Tag)",
  "user.manageSubscription": "Abo verwalten",
  "user.manageSubscriptionTitle":
    "Öffnet im Browser: kündigen, Zahlungsmethode ändern oder Rechnungen ansehen",
  "portal.noSubscription": "Für dieses Konto wurde kein Abo gefunden.",
  "welcome.greeting": "Willkommen",
  "welcome.greetingName": "Willkommen {name}",
  "welcome.newOpen": "Neu / Öffnen",
  "welcome.removeRecent": "Aus zuletzt verwendeten entfernen",
  "tutorialUi.dialogLabel": "Interaktives Tutorial",
  "tutorialUi.progressLabel": "Schritt {index} von {total}",
  "tutorialUi.back": "Zurück",
  "tutorialUi.next": "Weiter",
  "tutorialUi.continue": "Fortfahren",
  "tutorialUi.retry": "Erneut versuchen",
  "tutorialUi.working": "Wird bearbeitet…",
  "tutorialUi.blockedHint":
    "Nur der hervorgehobene Bereich ist aktiv. Folge den Schritten in dieser Karte.",
  "tutorialUi.exit": "Tutorial beenden",
  "tutorialUi.exitConfirmTitle": "Tutorial beenden?",
  "tutorialUi.exitConfirmBody":
    "Das Demo-Repository wird entfernt. Du kannst das Tutorial jederzeit über das Kontomenü erneut abspielen.",
  "tutorialUi.exitKeep": "Weitermachen",
  "tutorialUi.exitConfirm": "Beenden",
  "welcomeTour.title": "Willkommen bei ADGitter",
  "welcomeTour.intro":
    "Ein Git-Client, den du mit Gesten bedienst. Das kannst du damit tun:",
  "welcomeTour.graph.title": "Ein Graph zum Anfassen",
  "welcomeTour.graph.body":
    "Dein gesamter Verlauf als übersichtliche Karte, Spur für Spur. Klicken, per Rahmen markieren und ziehen – direkt im Graphen.",
  "welcomeTour.drag.title": "Zusammenführen, Rebase und Cherry-Pick per Ziehen",
  "welcomeTour.drag.body":
    "Zieh einen Branch oder Commit auf einen anderen und bestätige.",
  "welcomeTour.undo.title": "Rückgängig mit einem Klick",
  "welcomeTour.undo.body":
    "Merge, Rebase oder Reset mit einem Klick rückgängig machen.",
  "welcomeTour.surgery.title": "Eingriffe in den Verlauf",
  "welcomeTour.surgery.body":
    "Entferne eine Datei, die nie hätte committet werden dürfen, füge eine vergessene hinzu oder korrigiere eine alte Commit-Nachricht.",
  "welcomeTour.logAnytime.title": "Log Anytime",
  "welcomeTour.logAnytime.body":
    "Erstellt automatisch Snapshots deiner Arbeit, sodass du zu jedem Zeitpunkt zurückkehren kannst.",
  "welcomeTour.themes.title": "Themen",
  "welcomeTour.themes.body":
    "Ändere Farben und Stil des Graphen im Theme-Store.",
  "welcomeTour.issues.title": "Integrierter Issue-Tracker",
  "welcomeTour.issues.body":
    "Verbinde Jira, Asana, GitLab oder GitHub, erstelle einen Branch aus einem Issue und aktualisiere es während der Arbeit.",
  "welcomeTour.next": "Weiter",
  "welcomeTour.back": "Zurück",
  "welcomeTour.pageLabel": "Seite {page} von {total}",
  "welcomeTour.choiceTitle": "Wie möchtest du starten?",
  "welcomeTour.startTitle": "Interaktives Tutorial starten",
  "welcomeTour.startBody":
    "Übe jede Geste in einem Demo-Repository. Deine eigenen Projekte bleiben unberührt.",
  "welcomeTour.directTitle": "ADGitter direkt verwenden",
  "welcomeTour.directBody":
    "Überspringe das Tutorial. Du kannst es jederzeit über das Kontomenü erneut abspielen.",
  "firstUse.title": "Erste Schritte",
  "firstUse.pageLabel": "Seite {page} von {total}",
  "firstUse.next": "Weiter",
  "firstUse.back": "Zurück",
  "firstUse.close": "Schließen",
  "firstUse.repo.title": "Mit einem Repository starten",
  "firstUse.repo.intro":
    "ADGitter arbeitet mit Git-Repositorys in lokalen Ordnern. Beginne auf dem Startbildschirm.",
  "firstUse.repo.createTitle": "Ein leeres Repository erstellen",
  "firstUse.repo.createBody":
    "Klicke auf „Neu / Öffnen“, wähle einen Ordner, der noch kein Git-Repository ist, und klicke auf „Erstellen“.",
  "firstUse.repo.openTitle": "Ein bestehendes Repository öffnen",
  "firstUse.repo.openBody":
    "Klicke auf „Neu / Öffnen“ und wähle einen Ordner mit einem Git-Repository, oder klicke auf ein zuletzt verwendetes Projekt.",
  "firstUse.remote.title": "Ein Remote verbinden",
  "firstUse.remote.intro":
    "Ein Remote-Repository bei GitHub, GitLab, Bitbucket oder Azure DevOps ist der Ort, an dem du deine Commits sicherst und teilst.",
  "firstUse.remote.cloneTitle": "Mit einem Remote starten",
  "firstUse.remote.cloneBody":
    "Wähle unter Neu / Öffnen „Ein Remote-Repository klonen“, füge die Git-URL ein, wähle einen Speicherort und füge ein Zugriffstoken hinzu, falls das Repository privat ist.",
  "firstUse.remote.settingsTitle":
    "Ein Remote zu einem lokalen Repository hinzufügen",
  "firstUse.remote.settingsBody":
    "Erstelle zuerst bei deinem Anbieter ein leeres Repository. Öffne dann Einstellungen → Allgemein → Remote & Authentifizierung und gib die HTTPS-URL und dein Zugriffstoken ein.",
  "firstUse.remote.sshHint":
    "Lieber SSH? Lass die Remote-URL leer, dann verbindet sich ADGitter mit deinem SSH-Schlüssel.",
  "firstUse.tokens.title": "Persönliche Zugriffstoken",
  "firstUse.tokens.intro":
    "Mit einem Personal Access Token (PAT) kann ADGitter ohne dein Passwort pushen, pullen und Issues lesen. Erstelle es auf der Website des Anbieters und füge es in ADGitter ein.",
  "firstUse.tokens.where":
    "Git-Token gehören unter Einstellungen → Allgemein → Zugriffstoken. Issue-Tracker-Token gehören unter Einstellungen → Issue-Panel.",
  "firstUse.tokens.safety":
    "Behandle ein Token wie ein Passwort: Gib ihm nur die Rechte, die es braucht, setze ein Ablaufdatum und teile oder committe es niemals.",
  "firstUse.tokens.tabGit": "Git-Anbieter",
  "firstUse.tokens.tabIssues": "Issue-Tracker",
  "firstUse.tokens.openPage": "Token-Seite öffnen",
  "firstUse.tokens.scopes": "Erforderlicher Zugriff",
  "firstUse.tokens.steps": "So erstellst du es",
  "firstUse.git.github.scopes":
    "Classic Token: der Scope repo. Fine-grained Token: Repository permissions → Contents: Read and write.",
  "firstUse.git.github.steps":
    "Öffne Settings → Developer settings → Personal access tokens.\nWähle Generate new token.\nLege den obigen Zugriff fest, erzeuge das Token und kopiere es. GitHub zeigt es nur einmal an.",
  "firstUse.git.gitlab.scopes":
    "Die Scopes read_repository und write_repository (oder api).",
  "firstUse.git.gitlab.steps":
    "Öffne User settings → Access tokens und wähle Add new token.\nVergib einen Namen, setze ein Ablaufdatum und aktiviere die obigen Scopes.\nErstelle das Token und kopiere es.",
  "firstUse.git.bitbucket.scopes":
    "Ein Repository Access Token mit Repositories: Write (Read ist enthalten). App-Passwörter funktionieren nicht mehr.",
  "firstUse.git.bitbucket.steps":
    "Öffne dein Repository und dann Repository settings → Security → Access tokens.\nWähle Create Repository Access Token und gib ihm einen Namen.\nAktiviere Repositories: Write (Read ist enthalten), erstelle es, kopiere das Token und verwende es in ADGitter als Zugriffstoken.",
  "firstUse.git.azure.scopes": "Code: Read & write.",
  "firstUse.git.azure.steps":
    "Öffne User settings → Personal access tokens und wähle New Token.\nWähle deine Organisation und ein Ablaufdatum, dann Custom defined scopes.\nAktiviere Code: Read & write, erstelle das Token und kopiere es.",
  "firstUse.issue.jira.scopes":
    "Ein Atlassian-API-Token (nichts zum Ankreuzen). Dein Konto braucht die Berechtigung, Issues im Projekt zu bearbeiten. Verwende es zusammen mit deiner Atlassian-E-Mail-Adresse.",
  "firstUse.issue.jira.steps":
    "Öffne die Seite Atlassian API tokens und wähle Create API token.\nVergib eine Bezeichnung und ein Ablaufdatum.\nErstelle es und kopiere das Token.",
  "firstUse.issue.asana.scopes":
    "Ein persönliches Zugriffstoken mit denselben Rechten wie dein Asana-Konto (nichts zum Ankreuzen).",
  "firstUse.issue.asana.steps":
    "Öffne My apps in der Asana-Entwicklerkonsole.\nWähle Create new token und vergib einen Namen.\nKopiere das Token.",
  "firstUse.issue.gitlab.scopes": "Der Scope api.",
  "firstUse.issue.gitlab.steps":
    "Öffne User settings → Access tokens und wähle Add new token.\nVergib einen Namen, setze ein Ablaufdatum und aktiviere api.\nErstelle das Token und kopiere es.",
  "firstUse.issue.github.scopes":
    "Fine-grained Token: Repository permissions → Issues: Read and write. Ein Classic Token braucht stattdessen den Scope repo.",
  "firstUse.issue.github.steps":
    "Öffne Settings → Developer settings → Fine-grained tokens und wähle Generate new token.\nWähle die Repositories und setze Issues: Read and write.\nErzeuge es und kopiere das Token.",
  "firstUse.done.title": "Alles bereit",
  "firstUse.done.body": "Öffne oder erstelle ein Repository, um loszulegen.",
  "window.lockedUpsell":
    "Mehrere Fenster erfordern einen kostenpflichtigen Plan. Upgrade unter Einstellungen → Plan.",
  "toolbar.branches": "Branches & Tags",
  "toolbar.files": "Geänderte Dateien",
  "toolbar.push": "Push",
  "toolbar.pushOptions": "Weitere Push-Optionen",
  "toolbar.forcePush": "Force Push",
  "toolbar.pull": "Pull",
  "toolbar.undo": "Rückgängig",
  "toolbar.undoBlockedExternal":
    "Rückgängig ist nicht verfügbar: Dieses Repository wurde von einem anderen Git-Client geändert. Ändere hier etwas, um es erneut zu verwenden.",
  "toolbar.logAnytime": "Log Anytime",
  "toolbar.logAnytimeProjects": "Im Hintergrund laufende Projekte",
  "toolbar.logAnytimeRunning": "Läuft im Hintergrund",
  "toolbar.logAnytimeEmpty": "Keine Projekte laufen im Hintergrund",
  "toolbar.logAnytimeLastSnapshot": "Letzter Snapshot {time}",
  "toolbar.logAnytimeNoSnapshot": "Noch kein Snapshot",
  "toolbar.logAnytimeError": "Fehler: {error}",
  "status.ahead": "Voraus",
  "status.behind": "Zurück",
  "status.signedOut": "Nicht angemeldet",
  "status.configUnreadable": "Repository-Einstellungen nicht lesbar",
  "status.configUnreadableHint":
    "adgitter.config.json konnte nicht gelesen werden, daher gelten die Standardeinstellungen. Die Originaldatei wurde nach {file} gesichert.",
  "status.configUnsavableHint":
    "adgitter.config.json konnte weder gelesen noch gesichert werden. Änderungen an den Einstellungen werden erst gespeichert, wenn du die Datei reparierst oder verschiebst.",
  "time.today": "Heute",
  "time.yesterday": "Gestern",
  "empty.openRepo": "Repository öffnen",
  "empty.openHint": "Wähle ein lokales Git-Repository, um loszulegen.",
  "empty.firstBranch": "Erstelle deinen ersten Branch",
  "clone.gitUrl": "Remote-URL",
  "clone.pat": "Persönliches Zugriffstoken (PAT)",
  "clone.patHint":
    "Für private HTTPS-Repositorys erforderlich. Für öffentliche Repositorys oder SSH-URLs leer lassen.",
  "clone.cloning": "Wird geklont…",
  "clone.recursive": "Rekursiv klonen (inkl. Submodule)",
  "clone.patToggle": "Persönliches Zugriffstoken (optional)",
  "welcome.cloneRemote": "Von Remote klonen",
  "confirm.createRepo":
    "Dieser Ordner ist kein Git-Repository. Hier eines erstellen?",
  "common.close": "Schließen",
  "files.title": "Änderungen",
  "files.conflicted": "Konflikt",
  "files.staged": "Bereitgestellt",
  "files.changed": "Geändert",
  "files.untracked": "Nicht verfolgt",
  "files.ignored": "Ignoriert",
  "files.loading": "Wird geladen…",
  "files.clean": "Keine Änderungen im Arbeitsverzeichnis.",
  "files.stage": "Bereitstellen",
  "files.unstage": "Aus Staging entfernen",
  "files.discard": "Änderungen verwerfen",
  "files.openFile": "Im Standardeditor öffnen",
  "commit.message": "Commit-Nachricht",
  "commit.usingAccountEmail":
    "Keine Git-user.email gesetzt. Dieser Commit verwendet {email} als Autor.",
  "commit.usingAccountEmailHow":
    "Um eine andere E-Mail zu verwenden, lege sie unter Einstellungen → Allgemein → Git-Identität fest.",
  "commit.title": "Neuer Commit",
  "commit.create": "Commit {n}",
  "commit.creating": "Wird committet…",
  "commit.commitStaged": "{count} bereitgestellte committen",
  "commit.nothingStaged": "Nichts bereitgestellt",
  "commitDetails.filter": "Filter",
  "commitDetails.loading": "Änderungen werden geladen…",
  "commitDetails.noChanges": "Keine Dateiänderungen.",
  "commitDetails.history": "Dateiverlauf",
  "commitDetails.historyEmpty": "Kein Verlauf für diese Datei.",
  "commitDetails.editMessage": "Commit-Nachricht bearbeiten",
  "commitDetails.save": "Speichern",
  "commitDetails.copyBranch": "Branch-Namen kopieren ({branch})",
  "commitDetails.copyHash": "Vollständigen Commit-Hash kopieren ({sha})",
  "commitDetails.copied": "Kopiert",
  "commitDetails.viewDiff": "Diff anzeigen",
  "commitDetails.purgeFile": "Datei aus Verlauf entfernen",
  "commitDetails.linkedIssue": "Verknüpftes Issue öffnen",
  "commitDetails.addFile": "Datei hinzufügen",
  "commitDetails.addFilePickerTitle": "Datei aus dem Arbeitsverzeichnis wählen",
  "commitDetails.addFileEmpty":
    "Keine geänderten Dateien im Arbeitsverzeichnis.",
  "diff.loading": "Diff wird geladen…",
  "diff.none": "Kein Diff.",
  "diff.noChanges": "Keine Änderungen.",
  "diff.binary": "Binärdatei — kein Text-Diff.",
  "branchEdit.name": "Branch-Name",
  "branchEdit.color": "Farbe",
  "branchEdit.upstream": "Upstream",
  "branchEdit.upstreamNone": "(keiner)",
  "branchesPanel.addTag": "Hier Tag hinzufügen",
  "branchesPanel.addTagPlaceholder": "Tag-Name",
  "branchesPanel.edit": "Bearbeiten",
  "branchesPanel.fork": "Hier abzweigen",
  "branchesPanel.forkPlaceholder": "Neuer Branch-Name",
  "branchesPanel.goToIssue": "Zum verknüpften Issue",
  "branchesPanel.noUpstream": "Kein Upstream konfiguriert",
  "confirmRewrite.note": "Dies kann anschließend rückgängig gemacht werden.",
  "confirmRewrite.messagePlaceholder": "Neue Commit-Nachricht",
  "confirmRewrite.chooseBranch": "Welcher Branch ist das Ziel?",
  "confirmRewrite.chooseSourceBranch": "Welcher Branch ist die Quelle?",
  "confirmRewrite.chooseResetTarget":
    "Auf welchen Branch oder Commit zurücksetzen?",
  "general.autoPull": "Auto-Pull",
  "general.off": "Aus",
  "general.warning": "Warnung",
  "general.beforeCreateBranch": "Vor Branch-Erstellung",
  "general.beforePush": "Vor Push",
  "general.beforeCommit": "Vor Commit",
  "general.notify": "Benachrichtigen",
  "general.always": "Immer",
  "general.autoPullSeconds": "Countdown",
  "general.seconds": "Sekunden",
  "autoPull.title": "{before}: vom Remote pullen?",
  "autoPull.body":
    "„Nicht jetzt“ fährt ohne Pull fort. „Abbrechen“ stoppt den Vorgang.",
  "autoPull.skipped": "Ohne Pull fortgefahren.",
  "autoPull.cancelled": "Vorgang abgebrochen.",
  "autoPull.failed":
    "{before}: Pull fehlgeschlagen, der Vorgang wurde nicht ausgeführt. {reason}",
  "autoPull.conflicted":
    "{before}: Beim Pull sind Konflikte aufgetreten, der Vorgang wurde nicht ausgeführt. Löse die Konflikte und versuche es erneut.",
  "autoPull.pending": "Beantworte zuerst die offene Auto-Pull-Abfrage.",
  "general.unstaged": "Nicht bereitgestellte Dateien",
  "general.undoRedo": "Rückgängig-Verlauf",
  "general.times": "Schritte",
  "general.git": "Git",
  "general.dryRun": "Testlauf",
  "general.gitIdentity": "Git-Identität",
  "general.gitName": "Git-Name",
  "general.gitEmail": "Git-E-Mail",
  "general.useProjectEmail": "Projektidentität verwenden",
  "general.gitEmailHintGlobal": "Gilt für alle Repositorys (~/.gitconfig)",
  "general.gitEmailHintProject":
    "Nur dieses Repository (.git/config). Überschreibt die globale Identität.",
  "general.useAccountIdentity": "Identität des angemeldeten Kontos verwenden",
  "general.accountIdentityHint":
    "Nur dieses Repository (.git/config). Verwendet Name und E-Mail deines Kontos.",
  "general.accountIdentityNoAccount":
    "Anmelden, um die Identität des Kontos zu verwenden",
  "general.identityFallbackHint":
    "Kein Name oder keine E-Mail gesetzt. Der Standardwert wird verwendet.",
  "general.hideGhosts": "Unreferenzierte Commits ausblenden",
  "general.hideGhostsHint":
    "Alte Commits, die nach dem Umschreiben des Verlaufs nur für Rückgängig behalten werden",
  "general.remoteHeading": "Remote & Authentifizierung",
  "general.remoteUrl": "Remote-URL",
  "general.accessToken": "Zugriffstoken",
  "general.authHint":
    "Wird für Fetch, Pull und Push über HTTPS verwendet. Passwörter werden nicht unterstützt.",
  "general.openTokenPage": "Wo erhalte ich ein Zugriffstoken?",
  "general.remoteNoRepo":
    "Öffne ein Repository, um dessen Remote-URL und Zugriffstoken zu konfigurieren.",
  "general.remoteOverrideHint":
    "Aktuelles Remote: {url}. Gib eine URL ein, um stattdessen diese mit deinem Token zu verwenden, oder lass das Feld leer, um das aktuelle Remote per SSH-Schlüssel zu nutzen.",
  "panel.resize": "Zum Ändern der Panelbreite ziehen",
  "remote.notHttps":
    "Zugriffstokens funktionieren nur mit HTTPS-Remotes, daher sind Push, Pull sowie das Erstellen von Merge Requests und Issues deaktiviert. Stelle das Remote auf eine HTTPS-URL um oder entferne das Token, um SSH zu verwenden.",
  "personalize.graphTheme": "Graph-Thema",
  "personalize.textSize": "Textgröße",
  "personalize.small": "Klein",
  "personalize.medium": "Mittel",
  "personalize.large": "Groß",
  "personalize.animations": "Animiertes Feedback",
  "personalize.animationsHint":
    "Beim Committen, Mergen, Rebasen oder Cherry-Picken fliegen neue Commit-Kreise aus ihrem Quellkreis an ihre neue Position.",
  "personalize.preview": "Vorschau",
  "personalize.apply": "Anwenden",
  "personalize.inUse": "In Verwendung",
  "personalize.font": "Schriftart",
  "personalize.fontSystem": "System",
  "personalize.fontSans": "Serifenlos",
  "personalize.fontMono": "Monospace",
  "personalize.buy": "Kaufen",
  "personalize.owned": "Erworben",
  "personalize.author": "Autor",
  "personalize.refreshPurchase": "Kauf aktualisieren",
  "graphTheme.default.description":
    "Der eingebaute Metro-Graph — klare Schienen und volle Knoten.",
  "graphTheme.midnight.description":
    "Eine dunkelblaue Fläche mit sanften, hellen Schienen — angenehm für die Augen bei Nacht.",
  "shortcut.pressKeys": "Tasten drücken…",
  "shortcut.conflict":
    "Einige Tastenkürzel überschneiden sich. Ändere sie vor dem Speichern.",
  "shortcut.restoreDefaults": "Standardwerte wiederherstellen",
  "shortcut.action.switchHandTool": "Handwerkzeug umschalten",
  "shortcut.action.pull": "Pull",
  "shortcut.action.push": "Push",
  "shortcut.action.newBranch": "Neuer Branch",
  "shortcut.action.newTag": "Neuer Tag",
  "shortcut.action.showBranchPanel": "Branch-Panel anzeigen",
  "shortcut.action.showTagPanel": "Tag-Panel anzeigen",
  "shortcut.action.showSettingPanel": "Einstellungs-Panel anzeigen",
  "menu.cherryPickOnto": "Cherry-Pick auf {branch}",
  "menu.revert": "Revert dieses Commits",
  "menu.reword": "Nachricht umformulieren…",
  "menu.squash": "Zu einem Commit zusammenfassen…",
  "menu.resetMixed": "Branch hierher zurücksetzen (mixed)",
  "menu.resetHard": "Branch hierher zurücksetzen (hard)",
  "menu.drop": "Diesen Commit verwerfen",
  "menu.checkout": "Auschecken",
  "menu.mergeIntoParent": "{branch} zusammenführen in…",
  "menu.rebaseOntoParent": "Rebase auf {branch}…",
  "menu.branchCurrent": "{branch} (aktuell)",
  "menu.checkoutTag": "Tag {tag}",
  "menu.checkoutDetached": "Dieser Commit ({short}, detached)",
  "menu.createBranchHere": "Branch hier erstellen…",
  "menu.createBranchFrom": "Branch von {branch} erstellen…",
  "menu.branchProps": "Eigenschaften…",
  "menu.checkoutRemote": "Auschecken…",
  "createBranch.title": "Branch erstellen",
  "createBranch.from": "Von",
  "createBranch.name": "Branch-Name",
  "createBranch.placeholder": "feature/mein-branch",
  "remoteAdopt.title": "Diesen Remote-Branch verfolgen?",
  "remoteAdopt.body":
    "Der lokale Branch {branch} hat keinen Upstream. Soll er {remote} folgen und ausgecheckt werden?",
  "remoteAdopt.confirm": "Upstream setzen & auschecken",
  "remotePull.title": "Zum Abgleichen pullen?",
  "remotePull.body":
    "{branch} liegt {behind} Commit(s) hinter {remote}. Jetzt pullen?",
  "remotePull.confirm": "Pullen",
  "remotePull.skip": "Jetzt nicht",
  "notice.remoteInSync":
    "{branch} ausgecheckt — bereits auf dem Stand von {remote}.",
  "notice.remoteLocalAhead":
    "{branch} ausgecheckt — {ahead} Commit(s) vor {remote}; es gibt nichts zu pullen.",
  "notice.remoteDiverged":
    "{branch} ausgecheckt. Der Branch ist von {remote} abgewichen ({ahead} voraus, {behind} zurück). Pulle manuell, um zusammenzuführen.",
  "notice.remoteUpstreamSet":
    "{branch} verfolgt jetzt {remote} und ist ausgecheckt.",
  "notice.remotePullSkipped":
    "Nicht gepullt — {branch} liegt weiterhin {behind} Commit(s) hinter {remote}.",
  "remoteCheckout.title": "Remote-Branch auschecken",
  "remoteCheckout.body":
    "{name} ist ein Remote-Branch. Einen lokalen Branch erstellen, um daran zu arbeiten?",
  "remoteCheckout.localName": "Lokaler Branch-Name",
  "remoteCheckout.create": "Erstellen & auschecken",
  "remoteCheckout.detached": "Detached auschecken",
  "checkoutChoice.title": "Branch zum Auschecken wählen",
  "checkoutChoice.body": "Mehrere lokale Branches zeigen auf diesen Commit.",
  "op.revert.title": "Revert des Commits",
  "op.revert.body":
    "Erstellt einen neuen Commit, der „{subject}“ rückgängig macht.",
  "op.revert.confirm": "Revert",
  "op.cherryPick.titleOne": "Cherry-Pick eines Commits",
  "op.cherryPick.titleMany": "Cherry-Pick mehrerer Commits",
  "op.cherryPick.body": "{what} auf {branch} anwenden.",
  "op.cherryPick.whatOne": "„{subject}“",
  "op.cherryPick.whatMany": "{n} Commits",
  "op.cherryPick.confirm": "Cherry-Pick",
  "op.reset.title": "Zurücksetzen ({mode})",
  "op.reset.body": "{branch} zu {short} verschieben. {effect}",
  "op.reset.effectHard": "Änderungen im Arbeitsverzeichnis werden verworfen.",
  "op.reset.effectSoft": "Änderungen bleiben erhalten und bereitgestellt.",
  "op.reset.effectKeep": "Änderungen bleiben im Arbeitsverzeichnis erhalten.",
  "op.reset.confirm": "Zurücksetzen",
  "graph.resetTip.mixed":
    "Reset --mixed · Änderungen behalten, nicht bereitgestellt",
  "graph.resetTip.hard": "Reset --hard · alle Änderungen verwerfen",
  "graph.resetTip.soft": "Reset --soft · Änderungen bereitgestellt behalten",
  "graph.rebaseTip": "{branch} auf {short} rebasen",
  "graph.backToTop": "Nach oben",
  "graph.cherryPickTip":
    "{n} Commits per Cherry-Pick auf neuen Branch bei {short}",
  "op.drop.title": "Commit verwerfen",
  "op.drop.body":
    "„{subject}“ aus dem Verlauf entfernen. Spätere Commits werden neu geschrieben.",
  "op.drop.confirm": "Verwerfen",
  "op.reword.title": "Commit-Nachricht umformulieren",
  "op.reword.body":
    "Bearbeite die Nachricht unten. Spätere Commits werden neu geschrieben.",
  "op.reword.confirm": "Nachricht speichern",
  "op.squash.title": "Commits zusammenfassen",
  "op.squash.body":
    "{n} Commits mit der Nachricht unten zu einem zusammenfassen. Spätere Commits werden neu geschrieben.",
  "op.squash.confirm": "Zusammenfassen",
  "op.purgeFile.title": "Datei aus Verlauf entfernen",
  "op.purgeFile.body":
    "„{path}“ aus „{subject}“ und allen späteren Commits dieses Branches entfernen. Alle diese Commits werden neu geschrieben.",
  "op.purgeFile.confirm": "Datei entfernen",
  "op.addFile.title": "Datei zu Commit hinzufügen",
  "op.addFile.body":
    "„{path}“ zu „{subject}“ und allen späteren Commits dieses Branches hinzufügen. Alle diese Commits werden neu geschrieben.",
  "op.addFile.confirm": "Datei hinzufügen",
  "op.merge.title": "Branch zusammenführen",
  "op.merge.body":
    "{source} in {branch} zusammenführen (wenn möglich Fast-Forward).",
  "op.merge.confirm": "Zusammenführen",
  "op.mergeBranches.body":
    "{source} in {target} zusammenführen (wenn möglich Fast-Forward).",
  "op.mergeBranches.bodyCheckout":
    "{target} auschecken und {source} darin zusammenführen (wenn möglich Fast-Forward).",
  "op.rebase.title": "Branch rebasen",
  "op.rebase.body":
    "Spielt die Commits von {branch} auf {onto} erneut ab. Dies schreibt diese Commits neu.",
  "op.rebase.confirm": "Rebase",
  "op.rebaseBranch.body":
    "Spielt die Commits von {branch} auf {onto} erneut ab. Dies schreibt diese Commits neu.",
  "op.rebaseBranch.bodyCheckout":
    "Die Commits von {branch} auf {onto} neu anwenden. Dein aktueller Branch und dein Arbeitsverzeichnis bleiben unverändert. Diese Commits werden neu geschrieben.",
  "op.cherryPickNewBranch.title": "Cherry-Pick auf neuen Branch",
  "op.cherryPickNewBranch.bodyOne":
    "Erstellt einen neuen Branch bei {short} und wendet 1 Commit per Cherry-Pick darauf an.",
  "op.cherryPickNewBranch.bodyMany":
    "Erstellt einen neuen Branch bei {short} und wendet {n} Commits per Cherry-Pick darauf an.",
  "op.cherryPickNewBranch.confirm": "Cherry-Pick",
  "op.removeBranch.title": "Branch entfernen",
  "op.removeBranch.body":
    "Branch „{name}“ löschen. Commits, die nur auf diesem Branch liegen, sind danach nicht mehr erreichbar.",
  "op.removeBranch.confirm": "Branch entfernen",
  "op.forcePush.title": "Force Push",
  "op.forcePush.body":
    "Den Remote-Branch mit deinem lokalen Verlauf überschreiben. Commits auf dem Remote, die du lokal nicht hast, gehen verloren.",
  "op.forcePush.confirm": "Force Push",
  "resolve.banner":
    "Konflikt beim Anwenden von {short} ({op} auf {branch}). Löse jede Konfliktdatei, stelle sie bereit und klicke dann auf „Fortfahren“.",
  "resolve.continue": "Fortfahren",
  "resolve.abort": "Abbrechen",
  "resolve.stageAllFirst":
    "Stelle jede konfliktbehaftete Datei bereit, um fortzufahren.",
  "resolve.abortConfirm.title": "Die pausierte Operation abbrechen?",
  "resolve.abortConfirm.body":
    "Alles wird auf den Zustand vor Beginn der Operation zurückgesetzt. Alle von dir vorgenommenen Konfliktlösungen werden verworfen.",
  "resolve.abortConfirm.confirm": "Abbrechen",
  "resolve.bannerExternal":
    "Ein außerhalb von ADGitter gestartetes {op} läuft ({short} auf {branch}) — schließe es ab und fahre fort, oder brich es ab.",
  "resolve.stashedNote":
    "Deine nicht committeten Änderungen wurden automatisch gestasht und werden beim Fortfahren oder Abbrechen wiederhergestellt.",
  "resolve.forceDiscard": "Pausierten Zustand erzwungen verwerfen",
  "resolve.forceDiscardConfirm.title":
    "Pausierten Zustand erzwungen verwerfen?",
  "resolve.forceDiscardConfirm.body":
    "Erzwungenes Verwerfen setzt alles auf den Zustand vor Beginn der Operation zurück, einschließlich deiner nicht committeten Änderungen. Beim Auflösen vorgenommene Änderungen gehen verloren. Nutze es nur, wenn Abbrechen immer wieder fehlschlägt.",
  "resolve.forceDiscardConfirm.confirm": "Erzwungen verwerfen",
  "resolve.stashHint":
    "Deine Änderungen liegen im Stash ({oid}). Führe `git stash pop` aus, um sie wiederherzustellen.",
  "resolve.finishedWarning": "{op} wurde beendet, aber: {message}",
  "notice.pauseDiscarded": "Pausierter Zustand verworfen.",
  "notice.forceAborted":
    "Zurück im Zustand vor dem {op} auf {branch}; deine nicht committeten Änderungen wurden wiederhergestellt.",
  "resolve.forceDiscardWarning":
    "Erzwungenes Verwerfen mit Problemen beendet: {warnings}",
  "branch.head": "HEAD",
  "notice.undid": "{op} rückgängig gemacht",
  "notice.nothingToUndo": "Nichts rückgängig zu machen",
  "notice.pulled": "Vom Upstream gepullt",
  "notice.pushed": "Zum Upstream gepusht",
  "notice.forcePushed": "Zum Upstream force-gepusht",
  "notice.dryRunPush": "Testlauf — Push übersprungen",
  "notice.dryRunPull": "Testlauf — Pull übersprungen",
  "notice.commitInFiles":
    "Stelle deine Änderungen im Dateien-Panel bereit und committe sie.",
  "notice.reset": "Zurückgesetzt ({mode}) auf {short}.",
  "notice.purged": "{path} aus dem Verlauf entfernt.",
  "notice.addedFile": "{path} zum Verlauf hinzugefügt.",
  "notice.squashed": "{n} Commits zu einem zusammengefasst.",
  "notice.resolved": "Konflikte gelöst — {op} abgeschlossen.",
  "notice.opAborted":
    "Operation abgebrochen — vorheriger Zustand wiederhergestellt.",
  "notice.remapSkipped":
    "Verlauf umgeschrieben. Diese Branches haben Konflikte und wurden nicht rebased: {branches}. Rebase sie manuell.",
  "notice.branchCreated": "Branch {name} erstellt.",
  "notice.detachedAt": "{short} ausgecheckt (detached HEAD).",
  "notice.openFailed":
    "{name} konnte nicht geöffnet werden. Aus zuletzt verwendeten entfernen?",
  "notice.remoteCheckedOut":
    "{branch} erstellt und ausgecheckt, verfolgt den Remote.",
  "notice.detachedCheckedOut": "{name} ausgecheckt (detached HEAD).",
  "settings.general": "Allgemein",
  "settings.shortcut": "Tastenkombination",
  "settings.issuePanel": "Issue-Panel",
  "settings.account": "Konto",
  "settings.personalize": "Personalisieren",
  "settings.themes": "Themen",
  "settings.plan": "Plan",
  "settings.logAnytime": "Log Anytime",
  "settings.devices": "Geräte",
  "settings.scopeRepo": "In diesem Repository gespeichert",
  "settings.scopeGlobalFallback":
    "Kein Repository geöffnet — App-Standardwerte werden bearbeitet",
  "themeStore.lede":
    "Kaufe ein Thema einmal — es gehört dir dauerhaft, auf jedem Plan.",
  "themeStore.refresh": "Käufe aktualisieren",
  "themeStore.apply": "Anwenden",
  "themeStore.applied": "Angewendet",
  "themeStore.buy": "Kaufen ${price}",
  "themeStore.notForSale": "Noch nicht käuflich",
  "themeStore.notForSale.hint":
    "Dieses Theme ist noch nicht käuflich. Bitte später erneut nachsehen.",
  "themeStore.downloading": "Wird heruntergeladen…",
  "themeStore.update": "Aktualisieren",
  "themeStore.updating": "Wird aktualisiert…",
  "themeStore.updateAvailable": "Update verfügbar",
  "themeStore.error.offline":
    "Theme konnte nicht heruntergeladen werden. Prüfe deine Verbindung und versuche es erneut.",
  "themeStore.error.signIn": "Melde dich an, um dieses Theme herunterzuladen.",
  "themeStore.error.notOwned":
    "Du hast dieses Theme nicht gekauft. Falls doch, klicke auf „Käufe aktualisieren“.",
  "themeStore.error.notFound": "Dieses Theme ist nicht mehr verfügbar.",
  "themeStore.error.rejected":
    "Dieses Theme hat die Sicherheitsprüfung nicht bestanden und wurde nicht installiert.",
  "checkout.signingIn": "Warten auf die Anmeldung…",
  "checkout.signInCancelled":
    "Anmeldung abgebrochen – es wurde nichts gekauft.",
  "checkout.signInTimedOut":
    "Zeitüberschreitung bei der Anmeldung – es wurde nichts gekauft.",
  "checkout.signInFailed":
    "Anmeldung konnte nicht abgeschlossen werden – es wurde nichts gekauft.",
  "checkout.signInUnavailable":
    "Anmeldung ist gerade nicht möglich. Versuche es später erneut.",
  "checkout.unavailable":
    "Der Bezahlvorgang ist gerade nicht verfügbar. Versuche es später erneut.",
  "checkoutReturn.processing": "Kauf wird abgeschlossen…",
  "checkoutReturn.unlockedTheme":
    "Kauf abgeschlossen. Dein Theme kann jetzt angewendet werden.",
  "checkoutReturn.unlocked":
    "Kauf abgeschlossen — dein Konto wurde aktualisiert.",
  "checkoutReturn.pending":
    "Die Zahlung wird noch bestätigt. Dein Kauf wird freigeschaltet, sobald sie bestätigt ist. Klicke in ein paar Minuten auf „Erneut prüfen“.",
  "checkoutReturn.signInNeeded":
    "Melde dich an, um deinen Kauf freizuschalten.",
  "checkoutReturn.checkAgain": "Erneut prüfen",
  "account.signedOut":
    "Melde dich an, um dein Konto zu verwalten und kostenpflichtige Funktionen freizuschalten.",
  "account.signIn": "Anmelden",
  "account.signingIn": "Wird angemeldet…",
  "account.cancelSignIn": "Abbrechen",
  "account.signingInHint":
    "Schließe die Anmeldung im Browser ab. Danach kehrt die App von selbst zurück.",
  "account.signOut": "Abmelden",
  "account.signOutConfirm.title": "Auf diesem Gerät abmelden?",
  "account.signOutConfirm.body":
    "Bezahlte Funktionen und gekaufte Themes sind auf diesem Gerät erst wieder verfügbar, wenn du dich erneut anmeldest.",
  "account.signOutConfirm.bodyOffline":
    "Du bist offline. Bezahlte Funktionen und gekaufte Themes sind auf diesem Gerät dann nicht verfügbar, und du kannst dich erst wieder anmelden, wenn du online bist.",
  "account.signOutIncomplete":
    "Du bist abgemeldet, aber die Lizenz auf diesem Gerät konnte nicht entfernt werden. Starte ADGitter neu, um die Abmeldung abzuschließen.",
  "account.name": "Name",
  "account.email": "E-Mail",
  "account.username": "Benutzername",
  "account.manageHint": "Öffnet im Browser.",
  "account.emailCommitDefault":
    "Wird nur als Commit-Autor-E-Mail verwendet, wenn keine Git-user.email gesetzt ist.",
  "account.manageAccount": "Konto verwalten",
  "account.password": "Passwort & Sicherheit",
  "account.mfa": "Zwei-Faktor-Authentifizierung",
  "account.comingSoon": "Demnächst verfügbar",
  "account.mfaNotConfigured":
    "Zwei-Faktor-Authentifizierung ist noch nicht verfügbar.",
  "account.organization": "Organisation",
  "account.payment": "Zahlungsmethoden",
  "plan.currentBadge": "Aktuell",
  "plan.upgrade": "Upgrade",
  "plan.refresh": "Plan aktualisieren",
  "adGate.title": "Die kostenlose Version ist werbefinanziert",
  "adGate.body":
    "Die kostenlose Version zeigt eine Anzeige am unteren Fensterrand. Anzeigen finanzieren die Entwicklung von ADGitter. Wähle einen kostenpflichtigen Plan, um Anzeigen zu entfernen.",
  "adGate.data":
    "Die Anzeigen stammen von Carbon Ads; beim Einblenden erhält Carbon Ads deine IP-Adresse und Browserinformationen.",
  "adGate.privacy": "Datenschutzerklärung",
  "adGate.accept": "Werbung akzeptieren und kostenlos weiter nutzen",
  "adGate.buy": "Zu einem kostenpflichtigen Plan wechseln",
  "adGate.signIn": "Bereits gekauft? Anmelden",
  "adGate.decline": "Werbung nicht akzeptieren",
  "ad.label": "Werbung",
  "ad.fallback":
    "Diese Werbefläche finanziert die kostenlose Version von ADGitter. Mit einem kostenpflichtigen Plan entfällt sie.",
  "ad.remove": "Werbung entfernen",
  "ad.house.support.title": "Gefällt dir ADGitter?",
  "ad.house.support.body":
    "Ein kostenpflichtiger Plan entfernt dieses Banner und hilft uns, die App weiter zu verbessern.",
  "ad.house.plans": "Pläne ansehen",
  "ad.house.themes.title": "Ein neuer Look für deinen Graphen",
  "ad.house.themes.body":
    "Ändere das Graph-Thema in den Einstellungen. Die eingebauten Themen sind kostenlos.",
  "ad.house.themes.cta": "Thema wählen",
  "crashConsent.label": "Fehlerberichte",
  "crashConsent.message":
    "Absturz- und Fehlerberichte senden, damit wir Probleme beheben können? Die Berichte gehen über Sentry, E-Mail-Adressen und Dateipfade werden entfernt, dein Code ist nie enthalten. Du kannst das unter Einstellungen → Datenschutz ändern.",
  "crashConsent.allow": "Erlauben",
  "crashConsent.deny": "Nein danke",
  "settings.privacy": "Datenschutz",
  "privacy.crashReports": "Absturz- und Fehlerberichte senden (Sentry)",
  "privacy.crashReportsHint":
    "E-Mail-Adressen und Dateipfade werden vorher entfernt; Code oder Diffs sind nie enthalten.",
  "privacy.ads": "Werbung in der kostenlosen Version (Carbon Ads)",
  "privacy.adsPaid":
    "Kostenpflichtige Pläne zeigen keine Werbung und laden keinen Werbecode.",
  "privacy.adsWithdrawPay":
    "Du hast der Werbung zugestimmt. Wenn du die Einwilligung widerrufst, musst du erneut zustimmen oder einen kostenpflichtigen Plan wählen, um ADGitter weiter zu nutzen.",
  "privacy.adsWithdrawFree":
    "Du hast der Werbung zugestimmt. Wenn du widerrufst, wird keine Werbung mehr angezeigt.",
  "privacy.adsNotGiven":
    "Du hast der Werbung nicht zugestimmt, daher wird keine geladen.",
  "privacy.adsWithdraw": "Einwilligung widerrufen",
  "trial.offer": "{plan} {days} Tage kostenlos testen",
  "trial.note":
    "Keine Karte nötig. Nach Ablauf der Testphase kehrst du zu Free zurück. Eine Testphase pro Computer und Konto.",
  "trial.start": "Kostenlosen Test starten",
  "trial.starting": "Wird gestartet…",
  "trial.active": "{plan}-Test – endet am {date}.",
  "trial.ended": "Dein {plan}-Test ist am {date} abgelaufen.",
  "trial.used":
    "Dieser Computer oder dieses Konto hat den kostenlosen Test bereits genutzt.",
  "trial.failed":
    "Der Test konnte nicht gestartet werden. Versuche es später erneut.",
  "trial.badge": "Test",
  "trial.buy": "{plan} kaufen",
  "trial.activeDays": "{plan}-Test – noch {n} Tage (endet am {date}).",
  "trial.activeLastDay": "{plan}-Test – letzter Tag (endet am {date}).",
  "trial.expiring": "Dein {plan}-Test endet in {n} Tagen.",
  "trial.expiringLastDay": "Dein {plan}-Test endet innerhalb von 24 Stunden.",
  "trial.endedNotice":
    "Dein {plan}-Test ist abgelaufen – du bist wieder im kostenlosen Plan.",
  "plan.feature": "Funktion",
  "plan.free": "Kostenlos",
  "plan.basic": "Basic",
  "plan.advance": "Advance",
  "plan.enterprise": "Enterprise",
  "plan.team": "Team",
  "plan.interval.label": "Abrechnungszeitraum",
  "plan.interval.month": "Monatlich",
  "plan.interval.year": "Jährlich – 1 Monat sparen",
  "plan.feat.noAd": "Anzeigen entfernen",
  "plan.feat.applyTheme": "Benutzerdefiniertes Thema anwenden",
  "plan.feat.logBackground":
    "Log Anytime im Hintergrund + regelmäßige Snapshot-Konsolidierung",
  "plan.feat.tickets": "Priorisierte Support-Tickets",
  "plan.feat.multiWindow": "Mehrere Fenster",
  "plan.feat.seats": "Team-Plätze",
  "plan.feat.devices": "Gleichzeitige Geräte",
  "plan.seatsAddOn": "{seats} (Zusatzplätze erhältlich)",
  "plan.moreSeats": "Mehr Plätze nötig? Schreiben Sie uns eine E-Mail.",
  "deviceSeat.limitTitle": "Gerätelimit erreicht",
  "deviceSeat.limitBody":
    "Dieses Konto hat sein Gerätelimit erreicht. „OK“ meldet das älteste Gerät ab und verwendet stattdessen dieses; bei „Abbrechen“ bleibt dieses Gerät abgemeldet.",
  "deviceSeat.signedOut":
    "Dieses Gerät wurde abgemeldet, weil dein Konto jetzt auf einem anderen Gerät verwendet wird. Melde dich erneut an, um es hier weiter zu nutzen.",
  "devices.usage": "{used} von {max} Geräten",
  "devices.thisDevice": "Dieses Gerät",
  "devices.remove": "Entfernen",
  "devices.lastSeen": "Zuletzt gesehen {when}",
  "devices.neverSeen": "Nie gesehen",
  "devices.empty":
    "Noch keine Geräte. Melde dich an, um dieses Gerät zu synchronisieren.",
  "webhook.provider.slack": "Slack",
  "webhook.provider.jira": "Jira",
  "webhook.provider.github": "GitHub",
  "webhook.provider.gitlab": "GitLab",
  "webhook.scope.send_notification": "Benachrichtigung senden",
  "webhook.scope.commit": "Commit",
  "webhook.scope.leave_comment": "Kommentar hinterlassen",
  "webhook.scope.create_branch": "Branch erstellen",
  "webhook.scope.rename_branch": "Branch umbenennen",
  "webhook.scope.delete_branch": "Branch löschen",
  "issueProvider.description":
    "Verbinde einen Issue-Tracker mit diesem Repository. Änderungen im Issue-Panel werden dorthin synchronisiert.",
  "issueProvider.noRepo":
    "Öffne ein Repository, um einen Issue-Tracker zu verbinden.",
  "issueProvider.providerLabel": "Anbieter",
  "issueProvider.deploymentLabel": "Bereitstellung",
  "issueProvider.deployment.cloud": "Cloud",
  "issueProvider.deployment.selfHosted": "Selbst gehostet",
  "issueProvider.hostUrlLabel": "Host-URL",
  "issueProvider.hostUrlPlaceholder": "https://…",
  "issueProvider.usernameLabel": "E-Mail",
  "issueProvider.usernamePlaceholder": "du@beispiel.com",
  "issueProvider.tokenLabel": "Zugriffstoken",
  "issueProvider.tokenPlaceholder": "Persönliches Zugriffstoken einfügen",
  "issueProvider.scopeHint.github":
    "Verwende ein fein abgestuftes Token mit der Berechtigung „Issues: Read and write“.",
  "issueProvider.scopeHint.gitlab":
    "Verwende ein Token mit dem Bereich „api“ (oder „read_api“ für nur Lesen).",
  "issueProvider.scopeHint.jira":
    "Das Konto des Tokens benötigt die Berechtigung „Edit issues“ im Zielprojekt.",
  "issueProvider.scopeHint.asana":
    "Ein persönliches Zugriffstoken erbt die Berechtigungen deines Asana-Kontos.",
  "issueProvider.openTokenPage": "Wo bekomme ich ein Token?",
  "issueProvider.scopeLabel": "Bereich",
  "issueProvider.scopePlaceholder": "Repository / Projekt auswählen…",
  "issueProvider.loadingContainers": "Verfügbare Projekte werden geladen…",
  "issueProvider.connect": "Verbinden",
  "issueProvider.connecting": "Verbindung wird hergestellt…",
  "issueProvider.disconnect": "Trennen",
  "issueProvider.invalidToken":
    "Ungültiges Zugriffstoken. Prüfe das Token und seine Berechtigungen.",
  "issueProvider.errHostRequired":
    "Für diesen Anbieter ist eine Host-URL erforderlich.",
  "issueProvider.errEmailRequired":
    "Für Jira Cloud ist eine E-Mail-Adresse erforderlich.",
  "issueProvider.errVerifyFailed":
    "Zugriffstoken konnte nicht überprüft werden.",
  "issueProvider.switchHint":
    "Beim Verbinden wird der aktuell mit diesem Repository verbundene Tracker ersetzt.",
  "issueProvider.boundTo": "Verbunden mit {provider}",
  "issueProvider.state.disconnected": "Getrennt",
  "issueProvider.state.connected": "Verbunden",
  "issueProvider.state.error": "Fehler",
  "issueProvider.provider.jira": "Jira",
  "issueProvider.provider.asana": "Asana",
  "issueProvider.provider.gitlab": "GitLab",
  "issueProvider.provider.github": "GitHub",
  "issueProvider.credentialSaved": "Zugriffstoken gespeichert {masked}",
  "issueProvider.credentialSavedHint":
    "Im Schlüsselbund deines Systems gespeichert.",
  "issueProvider.replaceToken": "Ersetzen",
  "issueProvider.cancelReplace": "Gespeichertes Token behalten",
  "issueProvider.reconnecting":
    "Verbindung wird mit dem gespeicherten Token wiederhergestellt…",
  "issueProvider.errCredentialRejected":
    "Das gespeicherte Token wurde abgelehnt. Es ist möglicherweise abgelaufen oder wurde widerrufen. Klicke auf „Ersetzen“ und füge ein neues ein.",
  "issueProvider.errReconnectOffline":
    "Der Anbieter ist nicht erreichbar. Dein gespeichertes Token bleibt erhalten. Versuche es erneut, wenn du online bist.",
  "issueProvider.errTokenNotSaved":
    "Verbunden, aber das Token konnte nicht im Schlüsselbund gespeichert werden. Du musst es beim nächsten Mal erneut eingeben.",
  "issueProvider.scopeFilterPlaceholder": "Zum Filtern tippen…",
  "issueProvider.scopeNoMatches": "Kein passendes Projekt",
  "issueOAuth.method.label": "Verbindungsart",
  "issueOAuth.method.oauth": "Mit {provider} anmelden (OAuth)",
  "issueOAuth.method.pat": "Zugriffstoken (PAT)",
  "issueOAuth.clientId.label": "Client-ID der OAuth-App",
  "issueOAuth.clientId.placeholder": "Client-ID (optional)",
  "issueOAuth.clientId.hint":
    "Selbst gehostet: Registriere eine OAuth-App auf deinem Server und füge deren Client-ID ein, um dich per OAuth anzumelden. Leer lassen, um ein Zugriffstoken zu verwenden.",
  "issueOAuth.accounts.title": "Verbundene Konten",
  "issueOAuth.accounts.none": "Noch kein {provider}-Konto verbunden.",
  "issueOAuth.accounts.scopes": "Berechtigungen: {scopes}",
  "issueOAuth.accounts.sharedWith":
    "Wird auch in {count} weiteren Projekt(en) verwendet",
  "issueOAuth.accounts.use": "Verwenden",
  "issueOAuth.accounts.inUse": "In Verwendung",
  "issueOAuth.status.connected": "Verbunden",
  "issueOAuth.status.needsReconnect": "Neu verbinden nötig",
  "issueOAuth.connect": "Mit {provider} verbinden",
  "issueOAuth.connectAnother": "Weiteres Konto verbinden",
  "issueOAuth.reconnect": "Neu verbinden",
  "issueOAuth.disconnectAccount": "Konto trennen",
  "issueOAuth.disconnect.confirm":
    "{account} trennen? ADGitter vergisst diese Anmeldung.",
  "issueOAuth.disconnect.affects":
    "Diese Projekte verwenden das Konto ebenfalls und müssen sich danach neu anmelden:",
  "issueOAuth.disconnect.revokeManual":
    "ADGitter konnte den Zugriff bei {provider} nicht widerrufen. Um ihn vollständig zu entfernen, widerrufe ADGitter in deinen {provider}-Kontoeinstellungen.",
  "issueOAuth.flow.deviceTitle": "Gib diesen Code bei {provider} ein",
  "issueOAuth.flow.deviceHelp":
    "Kopiere den Code, öffne dann die Seite und füge ihn dort ein.",
  "issueOAuth.flow.copyOpen": "Kopieren und öffnen",
  "issueOAuth.flow.copied": "Code kopiert",
  "issueOAuth.flow.browserTitle": "Warte auf Autorisierung",
  "issueOAuth.flow.browserHelp":
    "Schließe die Anmeldung bei {provider} im Browser ab. Diese Anzeige aktualisiert sich automatisch.",
  "issueOAuth.flow.reopen": "Browser erneut öffnen",
  "issueOAuth.flow.waiting": "Warte auf Autorisierung…",
  "issueOAuth.flow.expired": "Der Code ist abgelaufen. Starte neu.",
  "issueOAuth.boundVia": "Angemeldet als",
  "issueOAuth.issue.reconnect":
    "Deine Verbindung zu {provider} ist nicht mehr gültig. Bitte verbinde dich neu.",
  "issueOAuth.issue.permission":
    "{provider} hat den Zugriff verweigert. Entweder hat ein Organisationsadministrator ADGitter noch nicht genehmigt, oder dieses Konto sieht das gewählte Repository bzw. Projekt nicht. Prüfe beides oder verwende stattdessen ein Zugriffstoken.",
  "issueOAuth.issue.generic":
    "Anmeldung bei {provider} fehlgeschlagen. Versuche es erneut.",
  "issueOAuth.usePatInstead": "Stattdessen Zugriffstoken verwenden",
  "issueOAuth.siteInaccessible":
    "Dieses Konto hat keinen Zugriff auf {site}. Verbinde ein Konto mit Zugriff oder prüfe die Site-URL.",
  "issueOAuth.privacy":
    "Bei Jira und Asana läuft das Token zum Austausch einmalig über den Server von ADGitter. Der Server speichert es nie.",
  "error.OAUTH_NOT_CONFIGURED":
    "Die Anmeldung per OAuth ist in diesem Build nicht verfügbar. Verwende stattdessen ein Zugriffstoken.",
  "issue.empty.needsReconnect":
    "Die Anmeldung beim Issue-Tracker dieses Repositorys ist nicht mehr gültig. Verbinde dich neu unter [[Einstellungen → Issue-Panel]].",
  "issue.empty.siteInaccessible":
    "Das verbundene Konto hat keinen Zugriff auf die Jira-Site dieses Repositorys. Verbinde ein anderes Konto unter [[Einstellungen → Issue-Panel]].",
  "issue.empty.permissionDenied":
    "Der Issue-Tracker hat den Zugriff verweigert. Entweder hat ein Organisationsadministrator ADGitter noch nicht genehmigt, oder dieses Konto sieht die Issues dieses Repositorys nicht – prüfe, ob Issues dafür aktiviert sind. Du kannst auch unter [[Einstellungen → Issue-Panel]] ein Zugriffstoken verwenden.",
  "firstUse.issue.oauth.intro":
    "Melde dich mit {provider} an, ohne ein Token zu erstellen. Öffne Einstellungen → Issue-Panel und wähle OAuth. Die Token-Schritte unten gelten, wenn OAuth blockiert ist, und für selbst gehostete Server.",
  "error.REPO_NOT_FOUND": "Repository nicht gefunden",
  "error.INVALID_PATH": "Ungültiger Pfad",
  "error.GIT_ERROR": "Git-Fehler",
  "error.IO_ERROR": "Dateisystemfehler",
  "error.INTERNAL_ERROR": "Etwas ist schiefgelaufen",
  "error.FEATURE_LOCKED":
    "Diese Funktion erfordert einen kostenpflichtigen Plan",
  "error.LICENSE_DEVICE_MISMATCH":
    "Diese Lizenz ist auf einem anderen Gerät registriert — melde dich erneut an, um sie auf diesem zu nutzen",
  "error.LICENSE_EXPIRED":
    "Deine Lizenz ist abgelaufen — verlängere sie, um kostenpflichtige Funktionen weiter zu nutzen",
  "error.NOT_SIGNED_IN": "Zum Fortfahren anmelden",
  "error.NO_SUBSCRIPTION": "Kein Abo gefunden",
  "error.CONFLICT": "Konflikt",
  "error.OPERATION_IN_PROGRESS":
    "Schließe das laufende {op} zuerst ab oder brich es ab",
  "error.UNTRACKED_WOULD_BE_OVERWRITTEN":
    "Nicht verfolgte Dateien würden überschrieben: {paths}. Verschiebe oder lösche sie oder committe sie und versuche es erneut.",
  "error.REMOTE_UPSTREAM_MISMATCH":
    "Dieser lokale Branch verfolgt einen anderen Remote-Branch",
  "error.MERGE_COMMIT_IN_RANGE":
    "Umschreiben über einen Merge-Commit hinweg ist nicht möglich",
  "error.INVALID_OPERATION": "Das ist nicht möglich",
  "error.PUSH_REJECTED":
    "Das Remote hat den Push abgelehnt — zuerst die neuen Commits pullen, dann erneut pushen",
  "error.AUTH_REQUIRED":
    "Dieses Remote erfordert eine Anmeldung. Hinterlegen Sie ein Zugriffstoken unter Einstellungen → Allgemein → Zugriffstoken (oder im Klonen-Dialog), oder richten Sie einen SSH-Schlüssel ein.",
  "error.AUTH_FAILED":
    "Das Remote hat Ihre Anmeldedaten abgelehnt. Prüfen Sie, ob das Zugriffstoken korrekt, nicht abgelaufen und mit den nötigen Berechtigungen versehen ist, oder ob Ihr SSH-Schlüssel beim Host registriert ist.",
  "error.PERMISSION_DENIED":
    "Keine Berechtigung für dieses Remote — prüfen Sie, ob das Zugriffstoken in dieses Repository schreiben darf",
  "error.REMOTE_NOT_FOUND":
    "Remote-Repository nicht gefunden — prüfen Sie die Remote-URL (ein privates Repository sieht für ein Token ohne Zugriff genauso aus)",
  "error.NETWORK_ERROR":
    "Remote nicht erreichbar — prüfen Sie Internetverbindung, Proxy oder VPN und versuchen Sie es erneut",
  "error.LOCKED":
    "Ein anderer Git-Prozess verwendet dieses Repository — warten Sie, bis er fertig ist (oder entfernen Sie die verwaiste .lock-Datei), und versuchen Sie es erneut",
  "error.UNCOMMITTED_CHANGES":
    "Sie haben nicht committete Änderungen, die dabei überschrieben würden. Committen oder stashen Sie sie und versuchen Sie es erneut.",
  "error.ALREADY_EXISTS": "Dieser Name existiert bereits",
  "error.INVALID_NAME": "Kein gültiger Name",
  "error.FILE_ACCESS_DENIED":
    "Zugriff auf eine lokale Datei verweigert — prüfen Sie die Ordnerberechtigungen",
  "error.FILE_NOT_FOUND": "Datei oder Ordner nicht gefunden",
  "error.DISK_FULL":
    "Der Datenträger ist voll. Geben Sie Speicherplatz frei und versuchen Sie es erneut.",
  "error.TRACKER_AUTH":
    "Der Issue-Tracker hat das Zugriffstoken abgelehnt. Prüfen Sie es unter Einstellungen → Issue-Panel.",
  "error.TRACKER_RATE_LIMIT":
    "Der Issue-Tracker begrenzt gerade die Anfragen. Versuchen Sie es gleich noch einmal.",
  "error.conflict":
    "{short} steht im Konflikt mit dem Ziel — löse ihn manuell oder mache die Operation rückgängig.",
  "toolbar.issues": "Issues",
  "issue.search": "Issues durchsuchen…",
  "issue.backToList": "Zurück zur Issue-Liste",
  "issue.overflow": "Weitere Aktionen",
  "issue.refresh": "Vom Anbieter aktualisieren",
  "issue.lockedUpsell": "Issue-Tracking erfordert den Advance-Plan.",
  "issue.boundBranch": "Verbundener Branch",
  "issue.linkedBranches": "Verknüpfte Branches",
  "issue.empty.title": "Issues",
  "issue.empty.pick": "Wähle ein Issue zum Öffnen.",
  "issue.empty.none": "Dieses Projekt hat noch keine Issues.",
  "issue.empty.projectsFailed": "Projekte konnten nicht geladen werden.",
  "issue.empty.retryProjects": "Erneut versuchen",
  "issue.empty.pickProject": "Wähle ein Projekt, um seine Issues anzuzeigen.",
  "issue.empty.noMatch": "Keine Issues entsprechen deiner Suche.",
  "issue.empty.unbound":
    "Mit diesem Repository ist kein Issue-Tracker verbunden. Verbinde einen unter [[Einstellungen → Issue-Panel]].",
  "issue.empty.credentialMissing":
    "Das Zugriffstoken für den Issue-Tracker dieses Repositorys fehlt. Gib es unter [[Einstellungen → Issue-Panel]] erneut ein.",
  "issue.empty.loadFailed":
    "Issues konnten nicht geladen werden. Prüfe deine Verbindung oder das Token unter [[Einstellungen → Issue-Panel]].",
  "issue.hoursUnit": "Std",
  "issue.status.created": "Erstellt",
  "issue.status.in_progress": "In Bearbeitung",
  "issue.status.done": "Erledigt",
  "issue.status.rejected": "Abgelehnt",
  "issue.field.project": "Projekt",
  "issue.field.status": "Status",
  "issue.field.labels": "Labels",
  "issue.field.assignee": "Zugewiesen an",
  "issue.field.due": "Fällig",
  "issue.field.milestone": "Meilenstein",
  "issue.field.spend": "Aufwand",
  "issue.field.cost": "Kosten",
  "issue.dueStart": "Start",
  "issue.dueEnd": "Ende",
  "issue.dueInvalid": "Das Startdatum muss vor oder am Enddatum liegen.",
  "issue.noAssignee": "Nicht zugewiesen",
  "issue.noMilestone": "Kein Meilenstein",
  "issue.noProject": "Kein Projekt",
  "issue.addLabel": "Label hinzufügen",
  "issue.spendLockedHint": "Nur im Status „In Bearbeitung“ bearbeitbar",
  "issue.field.unsupportedHint":
    "Von diesem Tracker nicht unterstützt: {reason}",
  "issue.field.caveatHint": "Hinweis: {reason}",
  "issue.field.caveatDestructive": "Warnung — dies löscht Daten: {reason}",
  "issue.error.saveFailed":
    "Änderung konnte nicht gespeichert werden und wurde rückgängig gemacht: {reason}",
  "issue.error.refreshFailed":
    "Dieses Issue konnte nicht aktualisiert werden: {reason}",
  "issue.error.actionFailed":
    "Die Aktion wurde nicht vollständig abgeschlossen: {reason}",
  "issue.action.new": "Neu…",
  "issue.action.reject": "Ablehnen",
  "issue.action.start": "Starten",
  "issue.action.startNewBranch": "Neuer Branch & starten",
  "issue.action.startJustGo": "Ohne Branch starten",
  "issue.action.withdraw": "Zurückziehen",
  "issue.action.done": "Erledigt",
  "issue.action.doneUpdateSpent": "Aufwand erfassen & schließen",
  "issue.action.doneJustClose": "Ohne Aufwand schließen",
  "issue.action.reopen": "Wieder öffnen",
  "issue.rejectedReason": "Abgelehnt: {reason}",
  "issue.comments.title": "Kommentare",
  "issue.comments.empty": "Noch keine Kommentare.",
  "issue.comments.placeholder": "Kommentar schreiben…",
  "issue.comments.mentionUsers": "Personen",
  "issue.comments.mentionIssues": "Issues",
  "issue.comments.mentionNone": "Keine Treffer",
  "issue.comments.send": "Senden",
  "issue.composer.title": "Neuer Branch & starten",
  "issue.composer.type": "Typ",
  "issue.composer.desc": "Kurzbeschreibung",
  "issue.composer.preview": "Branch-Name",
  "issue.composer.confirm": "Erstellen & auschecken",
  "issue.composer.invalid":
    "Gib eine Beschreibung ein, um einen gültigen Branch-Namen zu erstellen.",
  "issue.reject.title": "Issue ablehnen",
  "issue.reject.prompt": "Gib einen Grund ein. Er wird im Issue gespeichert.",
  "issue.reject.placeholder": "Grund…",
  "issue.reject.confirm": "Ablehnen",
  "issue.reject.required": "Ein Grund ist erforderlich.",
  "issue.new.title": "Neues Issue",
  "issue.new.titleField": "Titel",
  "issue.new.project": "Projekt",
  "issue.new.labels": "Labels (kommagetrennt)",
  "issue.new.projectFixed":
    "Vom Anbieter vorgegeben – Issues gehören zu diesem Repository.",
  "issue.new.labelsPick": "Schnellauswahl",
  "issue.new.labelsNone": "Dieses Repository hat noch keine Labels.",
  "issue.new.description": "Beschreibung",
  "issue.new.descriptionHint":
    "Markdown – @ erwähnt Personen, # verlinkt ein Issue",
  "issue.new.confirm": "Erstellen",
  "integration.createMr": "Merge Request erstellen",
  "integration.createIssue": "Issue erstellen",
  "integration.noToken":
    "Um Merge Requests oder Issues zu erstellen, lege unter Einstellungen → Allgemein eine HTTPS-Remote-URL und ein Zugriffstoken fest.",
  "integration.composeMr": "Neuer Merge Request",
  "integration.composeIssue": "Neues Issue",
  "integration.titleField": "Titel",
  "integration.target": "Anbieter",
  "integration.targetBranch": "Ziel-Branch",
  "integration.creating": "Wird erstellt…",
  "integration.created": "Erstellt:",
  "integration.authError":
    "Authentifizierung fehlgeschlagen. Prüfe das Zugriffstoken unter Einstellungen → Allgemein.",
  "integration.failed": "Anfrage fehlgeschlagen. Versuche es erneut.",
  "branchEdit.title": "Branch bearbeiten",
  "search.scopeLabel": "Suchbereich",
  "graph.commitLabel": "Commit {sha} auswählen oder ziehen",
  "graph.commitHint":
    "Klicken zum Auswählen · auf einen Branch/Commit ziehen, um Cherry-Pick oder Neuanordnung durchzuführen",
  "graph.mergeHint":
    "Auf einen anderen Branch-Kopf ziehen, um zusammenzuführen",
  "graph.crownHint":
    "Klicken, um HEAD auszuwählen · auf einen Commit ziehen, um zurückzusetzen (Shift = harter Reset, {mod} = weicher Reset)",
  "graph.crownLabel": "HEAD auswählen oder verschieben",
  "graph.newCommit": "Neuer Commit",
  "menu.dismiss": "Menü schließen",
  "colorPicker.sv": "Sättigung und Helligkeit",
  "colorPicker.hue": "Farbton",
  "colorPicker.hex": "Hex",
  "clone.title": "Repository klonen",
  "diff.close": "Diff schließen",
  "diff.title": "Datei-Diff",
  "branchesPanel.filter": "Filter",
  "branchesPanel.localHint":
    "Klicken zum Auswählen, Doppelklick für Checkout von {name}",
  "branchesPanel.cannotDeleteCurrent":
    "Der aktuelle Branch kann nicht gelöscht werden",
  "branchesPanel.delete": "Löschen",
  "branchesPanel.remoteHint":
    "Doppelklick oder Rechtsklick für Checkout von {name}",
  "branchesPanel.remoteTag": "remote",
  "branchesPanel.deleteTag": "Tag löschen",
  "branchesPanel.newTagPlaceholder": "Neuer Tag (bei HEAD)",
  "branchesPanel.branchesHeading": "Branches",
  "branchesPanel.tagsHeading": "Tags",
  "themeStore.previewSubject": "Commit-Betreff",
  "tutorial.hint.info": "Klicke auf Weiter, um fortzufahren.",
  "tutorial.hint.busy": "Wird vorbereitet…",
  "tutorial.welcome.title": "Willkommen bei ADGitter",
  "tutorial.welcome.body":
    "Merge, Rebase, Cherry-Pick und Reset per Ziehen im Commit-Graphen. Die Tour nutzt ein Übungs-Repository, deine Projekte bleiben unberührt.",
  "tutorial.choose.title": "Tour starten?",
  "tutorial.choose.body":
    "Lerne jede Geste an einem Übungs-Repository (etwa 10 Minuten) oder überspringe das Tutorial und leg direkt los. Du kannst es über das Kontomenü erneut abspielen.",
  "tutorial.createDemo.title": "Ein Übungs-Repository erstellen",
  "tutorial.createDemo.body":
    "ADGitter erstellt ein kleines Demo-Repository im App-Datenordner. Deine Repositorys und dein Konto bleiben unberührt. Klicke auf „Demo erstellen“, um zu beginnen.",
  "tutorial.createDemo.hint": "Klicke auf Demo erstellen, um fortzufahren.",
  "tutorial.createDemo.primary": "Demo erstellen",
  "tutorial.tourGraph.title": "Den Graphen lesen",
  "tutorial.tourGraph.body":
    "Jede Zeile ist ein Commit, der neueste steht oben. Farbige Spuren zeigen, wo Branches sich teilen und zusammenführen. Dieses Repository hat bereits einen gemergten Seiten-Branch und ein getaggtes Release.",
  "tutorial.tourCommit.title": "Ein Commit",
  "tutorial.tourCommit.body":
    "Jeder Kreis ist ein Commit. Wo zwei Spuren zusammenlaufen, ist der Commit ein Merge, zum Beispiel „Merge branch 'docs/intro'“. Klicke auf einen Commit, um ihn auszuwählen und Details zu sehen.",
  "tutorial.tourBranch.title": "Branch-Chips",
  "tutorial.tourBranch.body":
    "Der farbige Chip neben einem Commit ist ein Branch. Klicke, um ihn auszuwählen, doppelklicke, um ihn auszuchecken, oder zieh ihn auf deinen aktuellen Branch, um zu mergen. Das kleine v0.0.1 ist ein Tag.",
  "tutorial.tourHead.title": "Die HEAD-Krone",
  "tutorial.tourHead.body":
    "Die Krone markiert HEAD, den Commit, auf dem du bist. Zieh sie auf einen älteren Commit, um deinen Branch darauf zurückzusetzen.",
  "tutorial.tourHandle.title": "Der Merge-Griff",
  "tutorial.tourHandle.body":
    "Fahre mit der Maus über die Spitze eines Branches, dann erscheint darüber ein kleiner runder Griff. Ziehe diesen Griff auf die Spitze eines anderen Branches, um die beiden zusammenzuführen.",
  "tutorial.firstCommit.title": "Deinen ersten Commit erstellen",
  "tutorial.firstCommit.body":
    "ADGitter hat der Demo ein paar neue Dateien hinzugefügt. Öffne das Panel „Geänderte Dateien“, fahre mit der Maus über jede Datei, drücke ihre „+“-Schaltfläche zum Bereitstellen, gib dann eine Nachricht ein und committe.",
  "tutorial.firstCommit.hint":
    "Fahre über eine Datei und drücke ihre „+“-Schaltfläche zum Bereitstellen, dann committe.",
  "tutorial.seedHistory.title": "Ein belebterer Verlauf",
  "tutorial.seedHistory.body":
    "ADGitter hat zum Üben weitere Commits, drei Branches und zwei Tags hinzugefügt. Sieh dich um und klicke dann auf „Weiter“.",
  "tutorial.selectCommit.title": "Einen Commit auswählen",
  "tutorial.selectCommit.body":
    "Klicke auf einen Commit, um ihn auszuwählen und seine Details zu öffnen. Die meisten Gesten beginnen mit einer Auswahl.",
  "tutorial.selectCommit.hint": "Klicke im Graphen auf einen Commit.",
  "tutorial.selectMany.title": "Mehrere Commits auswählen",
  "tutorial.selectMany.body":
    "Zieh von einer freien Stelle aus einen Rahmen um zwei oder mehr Commits, oder halte {mod} gedrückt und klicke auf Commits. Ausgewählte Commits werden gemeinsam verschoben oder kopiert.",
  "tutorial.selectMany.hint": "Markiere mindestens zwei Commits per Rahmen.",
  "tutorial.mergeDrag.title": "Per Ziehen zusammenführen",
  "tutorial.mergeDrag.body":
    "Fahre über die Spitze von feature/login, bis der runde Griff erscheint, zieh ihn auf main und bestätige.",
  "tutorial.mergeDrag.hint":
    "Ziehe den runden Griff von feature/login auf main.",
  "tutorial.branchSelect.title": "Einen Branch auswählen",
  "tutorial.branchSelect.body":
    "Klicke auf den Chip feature/theme, um den ganzen Branch auszuwählen. Im nächsten Schritt rebast du ihn.",
  "tutorial.branchSelect.hint": "Klicke auf den Chip feature/theme.",
  "tutorial.rebase.title": "Einen Branch rebasen",
  "tutorial.rebase.body":
    "Zieh feature/theme auf main, um seine Commits auf main neu anzuwenden, und bestätige.",
  "tutorial.rebase.hint": "Ziehe feature/theme auf den Chip main.",
  "tutorial.cherryPick.title": "Einen Commit per Cherry-Pick übernehmen",
  "tutorial.cherryPick.body":
    "Klicke im Branch experiment auf den Commit „Try faster render“, halte dann Alt (⌥ auf dem Mac) gedrückt und ziehe ihn auf den Chip main. Eine Kopie genau dieses Commits landet auf main.",
  "tutorial.cherryPick.hint":
    "Ziehe „Try faster render“ bei gedrückter Alt-Taste auf den Chip main.",
  "tutorial.undo.title": "Den letzten Vorgang rückgängig machen",
  "tutorial.undo.body":
    "Klicke in der Symbolleiste auf „Rückgängig“, um den letzten Vorgang (den Cherry-Pick) aufzuheben. Es gibt kein Wiederholen.",
  "tutorial.undo.hint":
    "Klicke in der Symbolleiste auf die Schaltfläche Rückgängig.",
  "tutorial.reset.title": "Mit der HEAD-Krone zurücksetzen",
  "tutorial.reset.body":
    "Zieh die HEAD-Krone auf einen älteren Commit auf main und bestätige. Normales Ziehen macht einen Mixed-Reset; halte Shift für Hard (verwirft Änderungen) oder {mod} für Soft.",
  "tutorial.reset.hint": "Ziehe die Krone auf einen älteren Commit auf main.",
  "tutorial.undoReset.title": "Den Reset rückgängig machen",
  "tutorial.undoReset.body":
    "Klicke auf „Rückgängig“, um main an seine vorherige Stelle zurückzusetzen.",
  "tutorial.undoReset.hint":
    "Klicke in der Symbolleiste auf die Schaltfläche Rückgängig.",
  "tutorial.checkout.title": "Einen Branch auschecken",
  "tutorial.checkout.body":
    "Doppelklicke auf den Chip feature/theme, um zu wechseln. Die Krone springt zu diesem Branch.",
  "tutorial.checkout.hint": "Doppelklicke auf den Chip feature/theme.",
  "tutorial.openDetail.title": "Commit-Details öffnen",
  "tutorial.openDetail.body":
    "Klicke auf den Commit „Add config“. Seine Details listen die geänderten Dateien auf, darunter secrets.env, die nie hätte committet werden dürfen.",
  "tutorial.openDetail.hint": "Klicke auf den Commit „Add config“.",
  "tutorial.purge.title": "Eine Datei aus dem Verlauf entfernen",
  "tutorial.purge.body":
    "Fahre im Detail-Panel über secrets.env und drücke die Papierkorb-Schaltfläche („Datei aus Verlauf entfernen“), dann bestätige. Dieser Commit und alle späteren werden neu geschrieben.",
  "tutorial.purge.hint":
    "Fahre über secrets.env und drücke die Papierkorb-Schaltfläche.",
  "tutorial.addFile.title": "Eine Datei zu einem früheren Commit hinzufügen",
  "tutorial.addFile.body":
    "In deinem Arbeitsordner liegt jetzt eine sichere Vorlage, secrets.example.env. Drücke im Detail-Panel „Datei hinzufügen“, wähle secrets.example.env aus der Liste und bestätige. Sie wird dem Commit „Add config“ hinzugefügt.",
  "tutorial.addFile.hint":
    "Drücke „Datei hinzufügen“ und wähle secrets.example.env aus der Liste.",
  "tutorial.reword.title": "Eine Commit-Nachricht korrigieren",
  "tutorial.reword.body":
    "Der Commit „Add drak theme“ enthält einen Tippfehler. Wähle ihn aus, klicke in seinem Detailbereich auf „Commit-Nachricht bearbeiten“ und ändere sie in „Add dark theme“.",
  "tutorial.reword.hint": "Bearbeite die Nachricht von „Add drak theme“.",
  "tutorial.pushRejected.title": "Deine Arbeit pushen",
  "tutorial.pushRejected.body":
    "Klicke auf „Push“. Der Push wird abgelehnt, weil du Verlauf umgeschrieben hast, der schon auf dem Remote liegt.",
  "tutorial.pushRejected.hint": "Klicke in der Symbolleiste auf Push.",
  "tutorial.forcePush.title": "Force Push",
  "tutorial.forcePush.body":
    "Ein Force Push ersetzt den Remote-Branch durch deinen. Öffne das Menü mit den Push-Optionen, wähle „Force Push“ und bestätige. Auf geteilten Branches mit Vorsicht verwenden.",
  "tutorial.forcePush.hint": "Öffne die Push-Optionen und wähle Force Push.",
  "tutorial.logIntro.title": "Log Anytime",
  "tutorial.logIntro.body":
    "Solange ADGitter geöffnet ist, speichert Log Anytime Snapshots deines Arbeitsordners auf einem eigenen Branch, damit nicht committete Arbeit nicht verloren geht.",
  "tutorial.logOn.title": "Log Anytime einschalten",
  "tutorial.logOn.body":
    "Klicke in der Symbolleiste auf die Schaltfläche Log Anytime. Ein blinkender roter Punkt zeigt, dass aufgezeichnet wird.",
  "tutorial.logOn.hint": "Klicke auf die Schaltfläche Log Anytime.",
  "tutorial.logSim.title": "Snapshots erscheinen",
  "tutorial.logSim.body":
    "ADGitter hat ein paar Beispiel-Snapshots hinzugefügt. Sie erscheinen im Graphen auf dem Branch adgitter-log.",
  "tutorial.logOff.title": "Wieder ausschalten",
  "tutorial.logOff.body":
    "Klicke noch einmal auf die Schaltfläche Log Anytime, um die Aufzeichnung zu beenden. Der rote Punkt verschwindet.",
  "tutorial.logOff.hint": "Klicke erneut auf die Schaltfläche Log Anytime.",
  "tutorial.theme.title": "Ein Thema auswählen",
  "tutorial.theme.body":
    "Öffne Einstellungen (Zahnrad) → Personalisieren, wende ein Graph-Theme an und klicke auf „OK“.",
  "tutorial.theme.hint":
    "Öffne die Einstellungen, wende ein anderes Thema an und klicke dann auf OK.",
  "tutorial.issueBranch.title": "Einen Branch aus einem Issue erstellen",
  "tutorial.issueBranch.body":
    "Öffne das Issues-Panel und erstelle einen Branch aus einem Issue. ADGitter benennt und verknüpft den Branch für dich. Diese Beispiel-Issues werden nirgendwohin gesendet.",
  "tutorial.issueBranch.hint":
    "Öffne Issues und erstelle einen Branch für ein Issue.",
  "tutorial.issueStatus.title": "Das Issue aktuell halten",
  "tutorial.issueStatus.body":
    "Ändere während der Arbeit den Status des Issues, zum Beispiel auf In Bearbeitung, ohne ADGitter zu verlassen.",
  "tutorial.issueStatus.hint": "Ändere den Status des Issues im Panel.",
  "tutorial.finish.title": "Alles bereit",
  "tutorial.finish.body":
    "Das Demo-Repository wird jetzt entfernt. Als Nächstes zeigt eine kurze Anleitung, wie du dein Repository öffnest, ein Remote verbindest und Zugriffstokens erstellst.",
  "tutorial.finish.primary": "ADGitter verwenden",
};

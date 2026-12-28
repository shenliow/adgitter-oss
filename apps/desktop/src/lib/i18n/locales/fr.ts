import type { Catalog } from "../messages";

// French (Français) — full translation of the en source. Keys mirror `en`
// exactly; ${…} placeholders are preserved verbatim.
export const fr: Catalog = {
  "common.cancel": "Annuler",
  "common.confirm": "Confirmer",
  "common.ok": "OK",
  "common.create": "Créer",
  "common.reset": "Réinitialiser",
  "common.dismiss": "Fermer",
  "topbar.repoFallback": "Dépôt",
  "topbar.searchScope": "ce projet",
  "topbar.settings": "Paramètres",
  "topbar.account": "Compte",
  "topbar.back": "Retour aux dépôts",
  "search.placeholder": "Rechercher des commits, branches, tags…",
  "search.noResults": "Aucun résultat",
  "search.scope.commits": "Commits",
  "search.scope.message": "Message",
  "search.scope.author": "Auteur",
  "search.scope.hash": "Hash",
  "search.scope.time": "Heure",
  "search.scope.branch": "Branche",
  "search.scope.tag": "Tag",
  "search.placeholder.commits": "Rechercher des commits…",
  "search.placeholder.message": "Rechercher dans les messages de commit…",
  "search.placeholder.author": "Rechercher par nom ou e-mail d’auteur…",
  "search.placeholder.hash": "Rechercher par hash de commit…",
  "search.placeholder.time":
    "Rechercher par date, p. ex. 2026-08 ou 2026-08-19…",
  "search.placeholder.branch": "Rechercher des branches…",
  "search.placeholder.tag": "Rechercher des tags…",
  "logAnytime.enable": "Activer Log Anytime",
  "logAnytime.desc":
    "Tant qu'ADGitter est ouvert, des instantanés de votre arbre de travail sont enregistrés à intervalle régulier sur une branche dédiée.",
  "logAnytime.branch": "Branche de journalisation",
  "logAnytime.interval": "Instantané toutes les",
  "logAnytime.minutes": "minutes",
  "logAnytime.paidSection":
    "Arrière-plan et regroupement des instantanés (Advance+)",
  "logAnytime.background": "Exécuter en arrière-plan",
  "logAnytime.periodicSquash": "Regroupement périodique des instantanés",
  "logAnytime.autoPush": "Push automatique",
  "logAnytime.backgroundAutoPush": "Push automatique en arrière-plan",
  "logAnytime.locked": "Nécessite le forfait Advance",
  "logAnytime.compactNow": "Regrouper maintenant",
  "logAnytime.compacting": "Regroupement…",
  "logAnytime.compactDone": "Instantanés regroupés.",
  "logAnytime.compactNoop": "Aucun instantané à regrouper.",
  "logAnytime.compactFailed":
    "Impossible de regrouper les instantanés. Réessayez plus tard.",
  "logAnytime.noRepo": "Ouvrez un dépôt pour configurer Log Anytime.",
  "crash.title": "Une erreur s'est produite",
  "crash.body":
    "ADGitter a rencontré une erreur inattendue. Votre dépôt n'est pas affecté. Rechargez pour continuer.",
  "crash.reported": "Un rapport de diagnostic a été envoyé.",
  "crash.reload": "Recharger",
  "crash.dismiss": "Ignorer",
  "user.language": "Langue",
  "user.upgrade": "Passer à un forfait supérieur",
  "user.logout": "Se déconnecter",
  "user.replayTutorial": "Revoir le tutoriel",
  "user.signIn": "Se connecter",
  "user.signingIn": "Continuez dans le navigateur…",
  "user.signedOut": "Non connecté",
  "user.signInUnavailable": "Connexion indisponible",
  "user.planCurrent": "Forfait actuel : {plan}",
  "user.planTrialDays": "Forfait actuel : {plan} (essai · {n} jours restants)",
  "user.planTrialLastDay": "Forfait actuel : {plan} (essai · dernier jour)",
  "user.manageSubscription": "Gérer l'abonnement",
  "user.manageSubscriptionTitle":
    "S'ouvre dans le navigateur : résilier, changer de moyen de paiement ou consulter les factures",
  "portal.noSubscription": "Aucun abonnement trouvé pour ce compte.",
  "welcome.greeting": "Bienvenue",
  "welcome.greetingName": "Bienvenue {name}",
  "welcome.newOpen": "Nouveau / Ouvrir",
  "welcome.removeRecent": "Retirer des éléments récents",
  "tutorialUi.dialogLabel": "Tutoriel interactif",
  "tutorialUi.progressLabel": "Étape {index} sur {total}",
  "tutorialUi.back": "Précédent",
  "tutorialUi.next": "Suivant",
  "tutorialUi.continue": "Continuer",
  "tutorialUi.retry": "Réessayer",
  "tutorialUi.working": "Traitement en cours…",
  "tutorialUi.blockedHint":
    "Seule la zone en surbrillance est active. Suivez les étapes de cette carte.",
  "tutorialUi.exit": "Quitter le tutoriel",
  "tutorialUi.exitConfirmTitle": "Quitter le tutoriel ?",
  "tutorialUi.exitConfirmBody":
    "Le dépôt de démonstration sera supprimé. Vous pouvez rejouer le tutoriel à tout moment depuis le menu du compte.",
  "tutorialUi.exitKeep": "Poursuivre",
  "tutorialUi.exitConfirm": "Quitter",
  "welcomeTour.title": "Bienvenue dans ADGitter",
  "welcomeTour.intro":
    "Un client Git que l'on pilote avec des gestes. Voici ce que vous pouvez faire :",
  "welcomeTour.graph.title": "Un graphe que l'on touche",
  "welcomeTour.graph.body":
    "Tout votre historique sous forme de carte claire, voie par voie. Cliquez, sélectionnez par zone et faites glisser directement dessus.",
  "welcomeTour.drag.title": "Glissez pour fusionner, rebaser, cherry-pick",
  "welcomeTour.drag.body":
    "Déposez une branche ou un commit sur un autre, puis confirmez.",
  "welcomeTour.undo.title": "Annulation en un clic",
  "welcomeTour.undo.body":
    "Annulez une fusion, un rebase ou un reset en un clic.",
  "welcomeTour.surgery.title": "Chirurgie de l'historique",
  "welcomeTour.surgery.body":
    "Supprimez un fichier qui n'aurait jamais dû être commité, ajoutez-en un oublié ou corrigez un ancien message de commit.",
  "welcomeTour.logAnytime.title": "Log Anytime",
  "welcomeTour.logAnytime.body":
    "Crée automatiquement des instantanés de votre travail pour revenir à n'importe quel moment.",
  "welcomeTour.themes.title": "Thèmes",
  "welcomeTour.themes.body":
    "Changez les couleurs et le style du graphe dans la boutique de thèmes.",
  "welcomeTour.issues.title": "Suivi des tickets intégré",
  "welcomeTour.issues.body":
    "Connectez Jira, Asana, GitLab ou GitHub, puis créez une branche depuis un ticket et mettez-le à jour au fil de votre travail.",
  "welcomeTour.next": "Suivant",
  "welcomeTour.back": "Précédent",
  "welcomeTour.pageLabel": "Page {page} sur {total}",
  "welcomeTour.choiceTitle": "Comment souhaitez-vous commencer ?",
  "welcomeTour.startTitle": "Lancer le tutoriel interactif",
  "welcomeTour.startBody":
    "Entraînez-vous à chaque geste sur un dépôt de démonstration. Vos projets ne sont pas affectés.",
  "welcomeTour.directTitle": "Utiliser ADGitter directement",
  "welcomeTour.directBody":
    "Passez le tutoriel. Vous pouvez le rejouer à tout moment depuis le menu du compte.",
  "firstUse.title": "Premiers pas",
  "firstUse.pageLabel": "Page {page} sur {total}",
  "firstUse.next": "Suivant",
  "firstUse.back": "Précédent",
  "firstUse.close": "Fermer",
  "firstUse.repo.title": "Commencer avec un dépôt",
  "firstUse.repo.intro":
    "ADGitter fonctionne avec des dépôts Git dans des dossiers locaux. Commencez depuis l'écran d'accueil.",
  "firstUse.repo.createTitle": "Créer un dépôt vide",
  "firstUse.repo.createBody":
    "Cliquez sur « Nouveau / Ouvrir », choisissez un dossier qui n'est pas encore un dépôt Git, puis cliquez sur « Créer ».",
  "firstUse.repo.openTitle": "Ouvrir un dépôt existant",
  "firstUse.repo.openBody":
    "Cliquez sur « Nouveau / Ouvrir » et choisissez un dossier contenant un dépôt Git, ou cliquez sur un projet récent.",
  "firstUse.remote.title": "Connecter un dépôt distant",
  "firstUse.remote.intro":
    "Un dépôt distant sur GitHub, GitLab, Bitbucket ou Azure DevOps est l'endroit où vous sauvegardez et partagez vos commits.",
  "firstUse.remote.cloneTitle": "Partir d'un dépôt distant",
  "firstUse.remote.cloneBody":
    "Dans Nouveau / Ouvrir, choisissez « Cloner un dépôt distant », collez son URL Git, choisissez un emplacement et ajoutez un jeton d'accès si le dépôt est privé.",
  "firstUse.remote.settingsTitle": "Ajouter un dépôt distant à un dépôt local",
  "firstUse.remote.settingsBody":
    "Commencez par créer un dépôt vide chez votre fournisseur. Ouvrez ensuite Paramètres → Général → Dépôt distant et authentification, puis saisissez son URL HTTPS et votre jeton d'accès.",
  "firstUse.remote.sshHint":
    "Vous préférez SSH ? Laissez l'URL distante vide et ADGitter se connecte avec votre clé SSH.",
  "firstUse.tokens.title": "Jetons d'accès personnels",
  "firstUse.tokens.intro":
    "Un jeton d'accès personnel (PAT) permet à ADGitter de pousser, tirer et lire les tickets sans votre mot de passe. Créez-le sur le site du fournisseur, puis collez-le dans ADGitter.",
  "firstUse.tokens.where":
    "Les jetons Git se saisissent dans Paramètres → Général → Jeton d'accès. Les jetons des outils de suivi de tickets se saisissent dans Paramètres → Panneau des tickets.",
  "firstUse.tokens.safety":
    "Traitez un jeton comme un mot de passe : ne lui accordez que l'accès nécessaire, définissez une date d'expiration et ne le partagez ni ne le commitez jamais.",
  "firstUse.tokens.tabGit": "Fournisseurs Git",
  "firstUse.tokens.tabIssues": "Outils de suivi de tickets",
  "firstUse.tokens.openPage": "Ouvrir la page des jetons",
  "firstUse.tokens.scopes": "Accès requis",
  "firstUse.tokens.steps": "Comment en créer un",
  "firstUse.git.github.scopes":
    "Jeton classique : la portée repo. Jeton à granularité fine : Repository permissions → Contents: Read and write.",
  "firstUse.git.github.steps":
    "Ouvrez Settings → Developer settings → Personal access tokens.\nChoisissez Generate new token.\nDéfinissez l'accès ci-dessus, générez le jeton et copiez-le. GitHub ne l'affiche qu'une seule fois.",
  "firstUse.git.gitlab.scopes":
    "Les portées read_repository et write_repository (ou api).",
  "firstUse.git.gitlab.steps":
    "Ouvrez User settings → Access tokens et choisissez Add new token.\nDonnez-lui un nom, définissez une date d'expiration et cochez les portées ci-dessus.\nCréez le jeton et copiez-le.",
  "firstUse.git.bitbucket.scopes":
    "Un Repository Access Token avec Repositories: Write (Read est inclus). Les mots de passe d'application ne fonctionnent plus.",
  "firstUse.git.bitbucket.steps":
    "Ouvrez votre dépôt, puis Repository settings → Security → Access tokens.\nChoisissez Create Repository Access Token et donnez-lui un nom.\nCochez Repositories: Write (Read est inclus), créez-le, puis copiez le jeton et utilisez-le comme jeton d'accès dans ADGitter.",
  "firstUse.git.azure.scopes": "Code: Read & write.",
  "firstUse.git.azure.steps":
    "Ouvrez User settings → Personal access tokens et choisissez New Token.\nSélectionnez votre organisation et une date d'expiration, puis Custom defined scopes.\nCochez Code: Read & write, créez le jeton et copiez-le.",
  "firstUse.issue.jira.scopes":
    "Un jeton d'API Atlassian (rien à cocher). Votre compte doit avoir l'autorisation de modifier les tickets du projet. Utilisez-le avec votre e-mail Atlassian.",
  "firstUse.issue.jira.steps":
    "Ouvrez la page Atlassian API tokens et choisissez Create API token.\nDonnez-lui un libellé et une date d'expiration.\nCréez-le et copiez le jeton.",
  "firstUse.issue.asana.scopes":
    "Un jeton d'accès personnel, qui a les mêmes droits que votre compte Asana (rien à cocher).",
  "firstUse.issue.asana.steps":
    "Ouvrez My apps dans la console développeur d'Asana.\nChoisissez Create new token et donnez-lui un nom.\nCopiez le jeton.",
  "firstUse.issue.gitlab.scopes": "La portée api.",
  "firstUse.issue.gitlab.steps":
    "Ouvrez User settings → Access tokens et choisissez Add new token.\nDonnez-lui un nom, définissez une date d'expiration et cochez api.\nCréez le jeton et copiez-le.",
  "firstUse.issue.github.scopes":
    "Jeton à granularité fine : Repository permissions → Issues: Read and write. Un jeton classique nécessite plutôt la portée repo.",
  "firstUse.issue.github.steps":
    "Ouvrez Settings → Developer settings → Fine-grained tokens et choisissez Generate new token.\nSélectionnez les dépôts et définissez Issues: Read and write.\nGénérez-le et copiez le jeton.",
  "firstUse.done.title": "Tout est prêt",
  "firstUse.done.body": "Ouvrez ou créez un dépôt pour commencer.",
  "window.lockedUpsell":
    "Plusieurs fenêtres nécessitent un forfait payant. Passez à un forfait supérieur dans Paramètres → Forfait.",
  "toolbar.branches": "Branches et tags",
  "toolbar.files": "Fichiers modifiés",
  "toolbar.push": "Push",
  "toolbar.pushOptions": "Plus d'options de push",
  "toolbar.forcePush": "Push forcé",
  "toolbar.pull": "Pull",
  "toolbar.undo": "Annuler",
  "toolbar.undoBlockedExternal":
    "Annuler n'est pas disponible : ce dépôt a été modifié par un outil externe. Faites une modification ici pour annuler à nouveau.",
  "toolbar.logAnytime": "Log Anytime",
  "toolbar.logAnytimeProjects": "Projets exécutés en arrière-plan",
  "toolbar.logAnytimeRunning": "S'exécute en arrière-plan",
  "toolbar.logAnytimeEmpty": "Aucun projet ne s'exécute en arrière-plan",
  "toolbar.logAnytimeLastSnapshot": "Dernier instantané {time}",
  "toolbar.logAnytimeNoSnapshot": "Pas encore d'instantané",
  "toolbar.logAnytimeError": "Erreur : {error}",
  "status.ahead": "En avance",
  "status.behind": "En retard",
  "status.signedOut": "Non connecté",
  "status.configUnreadable": "Paramètres du dépôt illisibles",
  "status.configUnreadableHint":
    "Impossible de lire adgitter.config.json : les paramètres par défaut sont utilisés. Le fichier d'origine a été sauvegardé dans {file}.",
  "status.configUnsavableHint":
    "Impossible de lire ou de sauvegarder adgitter.config.json. Les modifications des paramètres ne seront pas enregistrées tant que ce fichier n'est pas corrigé ou déplacé.",
  "time.today": "Aujourd'hui",
  "time.yesterday": "Hier",
  "empty.openRepo": "Ouvrir un dépôt",
  "empty.openHint": "Choisissez un dépôt Git local pour commencer.",
  "empty.firstBranch": "Créez votre première branche",
  "clone.gitUrl": "URL distante",
  "clone.pat": "Jeton d'accès personnel (PAT)",
  "clone.patHint":
    "Requis pour les dépôts HTTPS privés. Laissez vide pour les dépôts publics ou les URL SSH.",
  "clone.cloning": "Clonage en cours…",
  "clone.recursive": "Cloner récursivement (avec les sous-modules)",
  "clone.patToggle": "Jeton d'accès personnel (facultatif)",
  "welcome.cloneRemote": "Cloner depuis un dépôt distant",
  "confirm.createRepo": "Ce dossier n'est pas un dépôt Git. En créer un ici ?",
  "common.close": "Fermer",
  "files.title": "Modifications",
  "files.conflicted": "En conflit",
  "files.staged": "Indexé",
  "files.changed": "Modifié",
  "files.untracked": "Non suivi",
  "files.ignored": "Ignoré",
  "files.loading": "Chargement…",
  "files.clean": "Aucune modification dans l'arbre de travail.",
  "files.stage": "Indexer",
  "files.unstage": "Désindexer",
  "files.discard": "Annuler les modifications",
  "files.openFile": "Ouvrir dans l'éditeur par défaut",
  "commit.message": "Message de commit",
  "commit.usingAccountEmail":
    "Aucun user.email Git n'est défini. Ce commit utilisera {email} comme auteur.",
  "commit.usingAccountEmailHow":
    "Pour utiliser une autre adresse, définissez-la dans Paramètres → Général → Identité Git.",
  "commit.title": "Nouveau commit",
  "commit.create": "Commiter {n}",
  "commit.creating": "Commit en cours…",
  "commit.commitStaged": "Committer {count} élément(s) indexé(s)",
  "commit.nothingStaged": "Rien d'indexé",
  "commitDetails.filter": "filtrer",
  "commitDetails.loading": "Chargement des modifications…",
  "commitDetails.noChanges": "Aucune modification de fichier.",
  "commitDetails.history": "Historique du fichier",
  "commitDetails.historyEmpty": "Aucun historique pour ce fichier.",
  "commitDetails.editMessage": "Modifier le message de commit",
  "commitDetails.save": "Enregistrer",
  "commitDetails.copyBranch": "Copier le nom de la branche ({branch})",
  "commitDetails.copyHash": "Copier le hash complet du commit ({sha})",
  "commitDetails.copied": "Copié",
  "commitDetails.viewDiff": "Voir la diff",
  "commitDetails.purgeFile": "Supprimer le fichier de l'historique",
  "commitDetails.linkedIssue": "Ouvrir le ticket lié",
  "commitDetails.addFile": "Ajouter un fichier",
  "commitDetails.addFilePickerTitle":
    "Choisir un fichier de l'arbre de travail",
  "commitDetails.addFileEmpty":
    "Aucun fichier modifié dans l'arbre de travail.",
  "diff.loading": "Chargement de la diff…",
  "diff.none": "Aucune diff.",
  "diff.noChanges": "Aucune modification.",
  "diff.binary": "Fichier binaire — pas de diff texte.",
  "branchEdit.name": "Nom de la branche",
  "branchEdit.color": "Couleur",
  "branchEdit.upstream": "Amont (upstream)",
  "branchEdit.upstreamNone": "(aucun)",
  "branchesPanel.addTag": "Ajouter un tag ici",
  "branchesPanel.addTagPlaceholder": "Nom du tag",
  "branchesPanel.edit": "Modifier",
  "branchesPanel.fork": "Créer une branche ici",
  "branchesPanel.forkPlaceholder": "Nom de la nouvelle branche",
  "branchesPanel.goToIssue": "Aller au ticket lié",
  "branchesPanel.noUpstream": "Aucun amont configuré",
  "confirmRewrite.note": "Cette action peut être annulée par la suite.",
  "confirmRewrite.messagePlaceholder": "Nouveau message de commit",
  "confirmRewrite.chooseBranch": "Quelle branche est la cible ?",
  "confirmRewrite.chooseSourceBranch": "Quelle branche est la source ?",
  "confirmRewrite.chooseResetTarget":
    "Réinitialiser vers quelle branche ou quel commit ?",
  "general.autoPull": "Pull automatique",
  "general.off": "Désactivé",
  "general.warning": "Avertissement",
  "general.beforeCreateBranch": "Avant de créer une branche",
  "general.beforePush": "Avant le push",
  "general.beforeCommit": "Avant le commit",
  "general.notify": "Notifier",
  "general.always": "Toujours",
  "general.autoPullSeconds": "Compte à rebours",
  "general.seconds": "secondes",
  "autoPull.title": "{before} : faire un pull depuis le distant ?",
  "autoPull.body":
    "« Pas maintenant » continue sans pull. « Annuler » arrête l'opération.",
  "autoPull.skipped": "Poursuite sans pull.",
  "autoPull.cancelled": "Opération annulée.",
  "autoPull.failed":
    "{before} : le pull a échoué, l'opération n'a pas été exécutée. {reason}",
  "autoPull.conflicted":
    "{before} : le pull a rencontré des conflits, l'opération n'a pas été exécutée. Résolvez les conflits, puis réessayez.",
  "autoPull.pending":
    "Répondez d'abord à la demande de pull automatique en cours.",
  "general.unstaged": "Fichiers non indexés",
  "general.undoRedo": "Historique d'annulation",
  "general.times": "étapes",
  "general.git": "Git",
  "general.dryRun": "Simulation (dry run)",
  "general.gitIdentity": "Identité Git",
  "general.gitName": "Nom Git",
  "general.gitEmail": "E-mail Git",
  "general.useProjectEmail": "Utiliser l’identité du projet",
  "general.gitEmailHintGlobal": "S'applique à tous les dépôts (~/.gitconfig)",
  "general.gitEmailHintProject":
    "Ce dépôt uniquement (.git/config). Remplace l'identité globale.",
  "general.useAccountIdentity": "Utiliser l’identité du compte connecté",
  "general.accountIdentityHint":
    "Ce dépôt uniquement (.git/config). Utilise le nom et l'e-mail de votre compte.",
  "general.accountIdentityNoAccount":
    "Connectez-vous pour utiliser l’identité du compte",
  "general.identityFallbackHint":
    "Aucun nom ni e-mail défini. La valeur par défaut sera utilisée.",
  "general.hideGhosts": "Masquer les commits non référencés",
  "general.hideGhostsHint":
    "Anciens commits conservés uniquement pour l'annulation après une réécriture de l'historique",
  "general.remoteHeading": "Dépôt distant et authentification",
  "general.remoteUrl": "URL distante",
  "general.accessToken": "Jeton d'accès",
  "general.authHint":
    "Utilisé pour fetch, pull et push via HTTPS. Les mots de passe ne sont pas pris en charge.",
  "general.openTokenPage": "Où obtenir un jeton ?",
  "general.remoteNoRepo":
    "Ouvrez un dépôt pour configurer son URL distante et son jeton d'accès.",
  "general.remoteOverrideHint":
    "Dépôt distant actuel : {url}. Saisissez une URL pour l'utiliser avec votre jeton, ou laissez vide pour conserver le dépôt distant actuel avec votre clé SSH.",
  "panel.resize": "Glisser pour redimensionner le panneau",
  "remote.notHttps":
    "Les jetons d'accès ne fonctionnent qu'avec des dépôts distants HTTPS : le push, le pull et la création de demandes de fusion ou de tickets sont désactivés. Passez le dépôt distant à une URL HTTPS, ou effacez le jeton pour utiliser SSH.",
  "personalize.graphTheme": "Thème du graphe",
  "personalize.textSize": "Taille du texte",
  "personalize.small": "Petit",
  "personalize.medium": "Moyen",
  "personalize.large": "Grand",
  "personalize.animations": "Retour animé",
  "personalize.animationsHint":
    "Lors d'un commit, d'une fusion, d'un rebase ou d'un cherry-pick, les nouveaux cercles de commit sont copiés depuis leur cercle source et glissent vers leur nouvelle position.",
  "personalize.preview": "Aperçu",
  "personalize.apply": "Appliquer",
  "personalize.inUse": "En cours d'utilisation",
  "personalize.font": "Police",
  "personalize.fontSystem": "Système",
  "personalize.fontSans": "Sans-serif",
  "personalize.fontMono": "Monospace",
  "personalize.buy": "Acheter",
  "personalize.owned": "Possédé",
  "personalize.author": "Auteur",
  "personalize.refreshPurchase": "Actualiser les achats",
  "graphTheme.default.description":
    "Le graphe métro intégré — des rails nets et des nœuds pleins.",
  "graphTheme.midnight.description":
    "Un fond bleu nuit et des rails doux et lumineux — reposant pour les yeux le soir.",
  "shortcut.pressKeys": "Appuyez sur des touches…",
  "shortcut.conflict":
    "Certains raccourcis sont en conflit. Modifiez-les avant d'enregistrer.",
  "shortcut.restoreDefaults": "Restaurer les valeurs par défaut",
  "shortcut.action.switchHandTool": "Basculer l'outil main",
  "shortcut.action.pull": "Pull",
  "shortcut.action.push": "Push",
  "shortcut.action.newBranch": "Nouvelle branche",
  "shortcut.action.newTag": "Nouveau tag",
  "shortcut.action.showBranchPanel": "Afficher le panneau Branches",
  "shortcut.action.showTagPanel": "Afficher le panneau Tags",
  "shortcut.action.showSettingPanel": "Afficher les paramètres",
  "menu.cherryPickOnto": "Cherry-pick sur {branch}",
  "menu.revert": "Annuler (revert) ce commit",
  "menu.reword": "Reformuler le message…",
  "menu.squash": "Fusionner en un seul commit (squash)…",
  "menu.resetMixed": "Réinitialiser la branche ici (mixed)",
  "menu.resetHard": "Réinitialiser la branche ici (hard)",
  "menu.drop": "Supprimer ce commit",
  "menu.checkout": "Checkout",
  "menu.mergeIntoParent": "Fusionner {branch} dans…",
  "menu.rebaseOntoParent": "Rebaser sur {branch}…",
  "menu.branchCurrent": "{branch} (actuelle)",
  "menu.checkoutTag": "Tag {tag}",
  "menu.checkoutDetached": "Ce commit ({short}, détaché)",
  "menu.createBranchHere": "Créer une branche ici…",
  "menu.createBranchFrom": "Créer une branche depuis {branch}…",
  "menu.branchProps": "Propriétés…",
  "menu.checkoutRemote": "Checkout…",
  "createBranch.title": "Créer une branche",
  "createBranch.from": "Depuis",
  "createBranch.name": "Nom de la branche",
  "createBranch.placeholder": "feature/ma-branche",
  "remoteAdopt.title": "Suivre cette branche distante ?",
  "remoteAdopt.body":
    "La branche locale {branch} n'a pas d'amont. La configurer pour suivre {remote} et faire un checkout ?",
  "remoteAdopt.confirm": "Définir l'amont et checkout",
  "remotePull.title": "Faire un pull pour synchroniser ?",
  "remotePull.body":
    "{branch} a {behind} commit(s) de retard sur {remote}. Faire un pull maintenant ?",
  "remotePull.confirm": "Pull",
  "remotePull.skip": "Pas maintenant",
  "notice.remoteInSync":
    "Checkout de {branch} — déjà synchronisée avec {remote}.",
  "notice.remoteLocalAhead":
    "Checkout de {branch} — {ahead} commit(s) d'avance sur {remote} ; rien à récupérer.",
  "notice.remoteDiverged":
    "Checkout de {branch} effectué. Elle a divergé de {remote} ({ahead} en avance, {behind} en retard). Faites un pull manuellement pour fusionner.",
  "notice.remoteUpstreamSet":
    "{branch} suit désormais {remote} et est maintenant la branche active.",
  "notice.remotePullSkipped":
    "Pas de pull — {branch} a toujours {behind} commit(s) de retard sur {remote}.",
  "remoteCheckout.title": "Checkout d'une branche distante",
  "remoteCheckout.body":
    "{name} est une branche distante. Créer une branche locale pour y travailler ?",
  "remoteCheckout.localName": "Nom de la branche locale",
  "remoteCheckout.create": "Créer et checkout",
  "remoteCheckout.detached": "Checkout détaché",
  "checkoutChoice.title": "Choisir la branche à extraire (checkout)",
  "checkoutChoice.body": "Plusieurs branches locales pointent vers ce commit.",
  "op.revert.title": "Annuler le commit (revert)",
  "op.revert.body": "Créer un nouveau commit qui annule « {subject} ».",
  "op.revert.confirm": "Revert",
  "op.cherryPick.titleOne": "Cherry-pick d'un commit",
  "op.cherryPick.titleMany": "Cherry-pick de commits",
  "op.cherryPick.body": "Appliquer {what} sur {branch}.",
  "op.cherryPick.whatOne": "« {subject} »",
  "op.cherryPick.whatMany": "{n} commits",
  "op.cherryPick.confirm": "Cherry-pick",
  "op.reset.title": "Réinitialiser ({mode})",
  "op.reset.body": "Déplacer {branch} vers {short}. {effect}",
  "op.reset.effectHard":
    "Les modifications de l'arbre de travail seront annulées.",
  "op.reset.effectSoft":
    "Les modifications sont conservées et restent indexées.",
  "op.reset.effectKeep":
    "Les modifications sont conservées dans l'arbre de travail.",
  "op.reset.confirm": "Réinitialiser",
  "graph.resetTip.mixed":
    "Reset --mixed · conserve les modifications, non indexées",
  "graph.resetTip.hard": "Reset --hard · annule toutes les modifications",
  "graph.resetTip.soft": "Reset --soft · conserve les modifications indexées",
  "graph.rebaseTip": "Rebaser {branch} sur {short}",
  "graph.backToTop": "Retour en haut",
  "graph.cherryPickTip":
    "Cherry-pick de {n} commits sur une nouvelle branche à {short}",
  "op.drop.title": "Supprimer le commit",
  "op.drop.body":
    "Supprimer « {subject} » de l'historique. Les commits suivants seront réécrits.",
  "op.drop.confirm": "Supprimer",
  "op.reword.title": "Reformuler le commit",
  "op.reword.body":
    "Modifiez le message ci-dessous. Les commits suivants seront réécrits.",
  "op.reword.confirm": "Enregistrer le message",
  "op.squash.title": "Fusionner les commits (squash)",
  "op.squash.body":
    "Combiner {n} commits en un seul avec le message ci-dessous. Les commits suivants seront réécrits.",
  "op.squash.confirm": "Squash",
  "op.purgeFile.title": "Supprimer le fichier de l'historique",
  "op.purgeFile.body":
    "Supprimer « {path} » de « {subject} » et de tous les commits suivants de cette branche. Tous ces commits seront réécrits.",
  "op.purgeFile.confirm": "Supprimer le fichier",
  "op.addFile.title": "Ajouter un fichier au commit",
  "op.addFile.body":
    "Ajouter « {path} » à « {subject} » et à tous les commits suivants de cette branche. Tous ces commits seront réécrits.",
  "op.addFile.confirm": "Ajouter le fichier",
  "op.merge.title": "Fusionner la branche",
  "op.merge.body":
    "Fusionner {source} dans {branch} (fast-forward si possible).",
  "op.merge.confirm": "Fusionner",
  "op.mergeBranches.body":
    "Fusionner {source} dans {target} (fast-forward si possible).",
  "op.mergeBranches.bodyCheckout":
    "Checkout de {target}, puis fusion de {source} dedans (fast-forward si possible).",
  "op.rebase.title": "Rebaser la branche",
  "op.rebase.body":
    "Rejouer les commits de {branch} sur {onto}. Cela réécrit ces commits.",
  "op.rebase.confirm": "Rebaser",
  "op.rebaseBranch.body":
    "Rejouer les commits de {branch} sur {onto}. Cela réécrit ces commits.",
  "op.rebaseBranch.bodyCheckout":
    "Rejouer les commits de {branch} sur {onto}. Votre branche actuelle et votre arbre de travail restent inchangés. Ces commits seront réécrits.",
  "op.cherryPickNewBranch.title": "Cherry-pick sur une nouvelle branche",
  "op.cherryPickNewBranch.bodyOne":
    "Créer une nouvelle branche à {short} et y cherry-pick 1 commit.",
  "op.cherryPickNewBranch.bodyMany":
    "Créer une nouvelle branche à {short} et y cherry-pick {n} commits.",
  "op.cherryPickNewBranch.confirm": "Cherry-pick",
  "op.removeBranch.title": "Supprimer la branche",
  "op.removeBranch.body":
    "Supprimer la branche « {name} ». Les commits présents uniquement sur cette branche deviendront inaccessibles.",
  "op.removeBranch.confirm": "Supprimer la branche",
  "op.forcePush.title": "Push forcé",
  "op.forcePush.body":
    "Écraser la branche distante avec votre historique local. Les commits distants absents de votre dépôt local seront perdus.",
  "op.forcePush.confirm": "Push forcé",
  "resolve.banner":
    "Conflit lors de l'application de {short} ({op} sur {branch}). Résolvez et indexez chaque fichier en conflit, puis cliquez sur « Continuer ».",
  "resolve.continue": "Continuer",
  "resolve.abort": "Abandonner",
  "resolve.stageAllFirst":
    "Indexez tous les fichiers en conflit pour continuer.",
  "resolve.abortConfirm.title": "Abandonner l'opération en pause ?",
  "resolve.abortConfirm.body":
    "Tout est restauré à l'état précédant le début de l'opération. Toutes les résolutions de conflit que vous avez effectuées sont abandonnées.",
  "resolve.abortConfirm.confirm": "Abandonner",
  "resolve.bannerExternal":
    "Un {op} démarré en dehors d’ADGitter est en cours ({short} sur {branch}) — terminez-le puis continuez, ou abandonnez.",
  "resolve.stashedNote":
    "Vos modifications non validées ont été mises de côté automatiquement (stash) et seront restaurées à la poursuite ou à l’abandon.",
  "resolve.forceDiscard": "Forcer l’abandon de l’état en pause",
  "resolve.forceDiscardConfirm.title": "Forcer l’abandon de l’état en pause ?",
  "resolve.forceDiscardConfirm.body":
    "L'abandon forcé remet tout dans l'état d'avant le début de l'opération, y compris vos modifications non validées. Les modifications faites pendant la résolution seront perdues. À utiliser uniquement si Abandonner échoue sans cesse.",
  "resolve.forceDiscardConfirm.confirm": "Forcer l’abandon",
  "resolve.stashHint":
    "Vos modifications sont dans le stash ({oid}). Exécutez `git stash pop` pour les restaurer.",
  "resolve.finishedWarning": "Le {op} est terminé, mais : {message}",
  "notice.pauseDiscarded": "État en pause abandonné.",
  "notice.forceAborted":
    "Retour à l'état d'avant le {op} sur {branch} ; vos modifications non validées ont été restaurées.",
  "resolve.forceDiscardWarning":
    "L'abandon forcé s'est terminé avec des problèmes : {warnings}",
  "branch.head": "HEAD",
  "notice.undid": "{op} annulé",
  "notice.nothingToUndo": "Rien à annuler",
  "notice.pulled": "Pull effectué depuis l'amont",
  "notice.pushed": "Push effectué vers l'amont",
  "notice.forcePushed": "Push forcé effectué vers l'amont",
  "notice.dryRunPush": "Simulation — push ignoré",
  "notice.dryRunPull": "Simulation — pull ignoré",
  "notice.commitInFiles":
    "Indexez et commitez vos modifications dans le panneau Fichiers.",
  "notice.reset": "Réinitialisé ({mode}) vers {short}.",
  "notice.purged": "{path} supprimé de l'historique.",
  "notice.addedFile": "{path} ajouté à l'historique.",
  "notice.squashed": "{n} commits fusionnés en un seul.",
  "notice.resolved": "Conflits résolus — {op} terminé.",
  "notice.opAborted": "Opération abandonnée — état précédent restauré.",
  "notice.remapSkipped":
    "Historique réécrit. Ces branches sont en conflit et n'ont pas été rebasées : {branches}. Rebasez-les manuellement.",
  "notice.branchCreated": "Branche {name} créée.",
  "notice.detachedAt": "{short} checkout (HEAD détaché).",
  "notice.openFailed":
    "Impossible d'ouvrir {name}. Le retirer des éléments récents ?",
  "notice.remoteCheckedOut":
    "{branch} créée et checkout, suivant le dépôt distant.",
  "notice.detachedCheckedOut": "{name} checkout (HEAD détaché).",
  "settings.general": "Général",
  "settings.shortcut": "Raccourcis",
  "settings.issuePanel": "Panneau des tickets",
  "settings.account": "Compte",
  "settings.personalize": "Personnalisation",
  "settings.themes": "Thèmes",
  "settings.plan": "Forfait",
  "settings.logAnytime": "Log Anytime",
  "settings.devices": "Appareils",
  "settings.scopeRepo": "Enregistré dans ce dépôt",
  "settings.scopeGlobalFallback":
    "Aucun dépôt ouvert — modification des valeurs par défaut de l'application",
  "themeStore.lede":
    "Achetez un thème une fois — il est à vous pour toujours, quel que soit votre forfait.",
  "themeStore.refresh": "Actualiser les achats",
  "themeStore.apply": "Appliquer",
  "themeStore.applied": "Appliqué",
  "themeStore.buy": "Acheter ${price}",
  "themeStore.notForSale": "Pas encore en vente",
  "themeStore.notForSale.hint":
    "Ce thème n'est pas encore proposé à la vente. Revenez plus tard.",
  "themeStore.downloading": "Téléchargement…",
  "themeStore.update": "Mettre à jour",
  "themeStore.updating": "Mise à jour…",
  "themeStore.updateAvailable": "Mise à jour disponible",
  "themeStore.error.offline":
    "Impossible de télécharger ce thème. Vérifiez votre connexion et réessayez.",
  "themeStore.error.signIn": "Connectez-vous pour télécharger ce thème.",
  "themeStore.error.notOwned":
    "Vous n'avez pas acheté ce thème. Si c'est déjà fait, cliquez sur « Actualiser les achats ».",
  "themeStore.error.notFound": "Ce thème n'est plus disponible.",
  "themeStore.error.rejected":
    "Ce thème a échoué au contrôle de sécurité et n'a pas été installé.",
  "checkout.signingIn": "En attente de la connexion…",
  "checkout.signInCancelled": "Connexion annulée — aucun achat effectué.",
  "checkout.signInTimedOut":
    "Délai de connexion dépassé — aucun achat effectué.",
  "checkout.signInFailed":
    "La connexion n'a pas pu aboutir — aucun achat effectué.",
  "checkout.signInUnavailable":
    "Connexion indisponible pour le moment. Réessayez plus tard.",
  "checkout.unavailable":
    "Le paiement est indisponible pour le moment. Réessayez plus tard.",
  "checkoutReturn.processing": "Finalisation de votre achat…",
  "checkoutReturn.unlockedTheme":
    "Achat terminé. Votre thème est prêt à être appliqué.",
  "checkoutReturn.unlocked": "Achat terminé — votre compte a été mis à jour.",
  "checkoutReturn.pending":
    "Le paiement est en cours de confirmation. Votre achat sera débloqué dès sa confirmation. Cliquez sur « Vérifier à nouveau » dans quelques minutes.",
  "checkoutReturn.signInNeeded":
    "Connectez-vous pour terminer le déblocage de votre achat.",
  "checkoutReturn.checkAgain": "Vérifier à nouveau",
  "account.signedOut":
    "Connectez-vous pour gérer votre compte et débloquer les fonctionnalités payantes.",
  "account.signIn": "Se connecter",
  "account.signingIn": "Connexion en cours…",
  "account.cancelSignIn": "Annuler",
  "account.signingInHint":
    "Terminez la connexion dans votre navigateur. Le retour ici est automatique.",
  "account.signOut": "Se déconnecter",
  "account.signOutConfirm.title": "Se déconnecter sur cet appareil ?",
  "account.signOutConfirm.body":
    "Les fonctionnalités payantes et les thèmes achetés seront indisponibles sur cet appareil jusqu'à votre prochaine connexion.",
  "account.signOutConfirm.bodyOffline":
    "Vous êtes hors ligne. Les fonctionnalités payantes et les thèmes achetés seront indisponibles sur cet appareil, et vous ne pourrez pas vous reconnecter avant d'être de nouveau en ligne.",
  "account.signOutIncomplete":
    "Vous êtes déconnecté, mais la licence de cet appareil n'a pas pu être supprimée. Redémarrez ADGitter pour terminer la déconnexion.",
  "account.name": "Nom",
  "account.email": "E-mail",
  "account.username": "Nom d'utilisateur",
  "account.manageHint": "S'ouvre dans votre navigateur.",
  "account.emailCommitDefault":
    "Utilisé comme e-mail d'auteur des commits uniquement si user.email n'est pas défini dans Git.",
  "account.manageAccount": "Gérer le compte",
  "account.password": "Mot de passe et sécurité",
  "account.mfa": "Authentification à deux facteurs",
  "account.comingSoon": "Bientôt disponible",
  "account.mfaNotConfigured":
    "L'authentification à deux facteurs n'est pas encore disponible.",
  "account.organization": "Organisation",
  "account.payment": "Moyens de paiement",
  "plan.currentBadge": "Actuel",
  "plan.upgrade": "Passer à un forfait supérieur",
  "plan.refresh": "Actualiser le forfait",
  "adGate.title": "La version gratuite est financée par la publicité",
  "adGate.body":
    "La version gratuite affiche une publicité en bas de la fenêtre. Les publicités financent le développement d'ADGitter. Choisissez un forfait payant pour les supprimer.",
  "adGate.data":
    "Les publicités sont fournies par Carbon Ads, qui reçoit votre adresse IP et des informations sur votre navigateur lorsqu’une publicité s’affiche.",
  "adGate.privacy": "Politique de confidentialité",
  "adGate.accept": "Accepter la publicité et continuer gratuitement",
  "adGate.buy": "Passer à un forfait payant",
  "adGate.signIn": "Déjà payé ? Se connecter",
  "adGate.decline": "Ne pas accepter la publicité",
  "ad.label": "Publicité",
  "ad.fallback":
    "Cet espace publicitaire finance la version gratuite d’ADGitter. Passez à une formule payante pour le retirer.",
  "ad.remove": "Retirer la publicité",
  "ad.house.support.title": "Vous aimez ADGitter ?",
  "ad.house.support.body":
    "Un forfait payant retire cette bannière et nous aide à continuer d’améliorer l’application.",
  "ad.house.plans": "Voir les forfaits",
  "ad.house.themes.title": "Donnez un nouveau style à votre graphe",
  "ad.house.themes.body":
    "Changez le thème du graphe dans les paramètres. Les thèmes intégrés sont gratuits.",
  "ad.house.themes.cta": "Choisir un thème",
  "crashConsent.label": "Rapports d’erreur",
  "crashConsent.message":
    "Envoyer des rapports de plantage et d'erreur pour nous aider à corriger les problèmes ? Ils passent par Sentry, les adresses e-mail et chemins de fichiers sont retirés, et votre code n'est jamais inclus. Vous pouvez changer cela dans Paramètres → Confidentialité.",
  "crashConsent.allow": "Autoriser",
  "crashConsent.deny": "Non merci",
  "settings.privacy": "Confidentialité",
  "privacy.crashReports":
    "Envoyer les rapports de plantage et d’erreur (Sentry)",
  "privacy.crashReportsHint":
    "Les adresses e-mail et chemins de fichiers sont retirés au préalable ; aucun code ni diff n’est inclus.",
  "privacy.ads": "Publicité de la version gratuite (Carbon Ads)",
  "privacy.adsPaid":
    "Les forfaits payants n'affichent aucune publicité et ne chargent aucun code publicitaire.",
  "privacy.adsWithdrawPay":
    "Vous avez accepté la publicité. Si vous retirez votre consentement, vous devrez l'accepter à nouveau ou choisir un forfait payant pour continuer à utiliser ADGitter.",
  "privacy.adsWithdrawFree":
    "Vous avez accepté la publicité. Si vous retirez votre consentement, elle ne s’affichera plus.",
  "privacy.adsNotGiven":
    "Vous n’avez pas accepté la publicité ; aucune n’est chargée.",
  "privacy.adsWithdraw": "Retirer le consentement",
  "trial.offer": "Essayez {plan} gratuitement pendant {days} jours",
  "trial.note":
    "Aucune carte requise. À la fin de l'essai, vous repassez à Free. Un essai par ordinateur et par compte.",
  "trial.start": "Commencer l’essai gratuit",
  "trial.starting": "Démarrage…",
  "trial.active": "Essai {plan} — se termine le {date}.",
  "trial.ended": "Votre essai {plan} s’est terminé le {date}.",
  "trial.used": "Cet ordinateur ou ce compte a déjà utilisé son essai gratuit.",
  "trial.failed":
    "Impossible de démarrer l’essai pour le moment. Réessayez plus tard.",
  "trial.badge": "Essai",
  "trial.buy": "Acheter {plan}",
  "trial.activeDays":
    "Essai {plan} — {n} jours restants (se termine le {date}).",
  "trial.activeLastDay": "Essai {plan} — dernier jour (se termine le {date}).",
  "trial.expiring": "Votre essai {plan} se termine dans {n} jours.",
  "trial.expiringLastDay":
    "Votre essai {plan} se termine dans moins de 24 heures.",
  "trial.endedNotice":
    "Votre essai {plan} est terminé — vous êtes revenu au forfait gratuit.",
  "plan.feature": "Fonctionnalité",
  "plan.free": "Gratuit",
  "plan.basic": "Basic",
  "plan.advance": "Advance",
  "plan.enterprise": "Enterprise",
  "plan.team": "Team",
  "plan.interval.label": "Période de facturation",
  "plan.interval.month": "Mensuel",
  "plan.interval.year": "Annuel — 1 mois offert",
  "plan.feat.noAd": "Supprimer les publicités",
  "plan.feat.applyTheme": "Appliquer un thème personnalisé",
  "plan.feat.logBackground":
    "Log Anytime en arrière-plan + regroupement périodique des instantanés",
  "plan.feat.tickets": "Tickets de support prioritaires",
  "plan.feat.multiWindow": "Plusieurs fenêtres",
  "plan.feat.seats": "Sièges d'équipe",
  "plan.feat.devices": "Appareils simultanés",
  "plan.seatsAddOn": "{seats} (sièges supplémentaires disponibles)",
  "plan.moreSeats": "Besoin de plus de sièges ? Écrivez-nous par e-mail.",
  "deviceSeat.limitTitle": "Limite d'appareils atteinte",
  "deviceSeat.limitBody":
    "Ce compte a atteint sa limite d'appareils. « OK » déconnecte l'appareil le plus ancien et utilise celui-ci à la place ; « Annuler » laisse cet appareil déconnecté.",
  "deviceSeat.signedOut":
    "Cet appareil a été déconnecté, car votre compte est maintenant utilisé sur un autre appareil. Reconnectez-vous pour continuer à l'utiliser ici.",
  "devices.usage": "{used} sur {max} appareils",
  "devices.thisDevice": "Cet appareil",
  "devices.remove": "Retirer",
  "devices.lastSeen": "Vu pour la dernière fois {when}",
  "devices.neverSeen": "Jamais vu",
  "devices.empty":
    "Aucun appareil pour le moment. Connectez-vous pour synchroniser cet appareil.",
  "webhook.provider.slack": "Slack",
  "webhook.provider.jira": "Jira",
  "webhook.provider.github": "GitHub",
  "webhook.provider.gitlab": "GitLab",
  "webhook.scope.send_notification": "Envoyer une notification",
  "webhook.scope.commit": "Commit",
  "webhook.scope.leave_comment": "Laisser un commentaire",
  "webhook.scope.create_branch": "Créer une branche",
  "webhook.scope.rename_branch": "Renommer la branche",
  "webhook.scope.delete_branch": "Supprimer la branche",
  "issueProvider.description":
    "Connectez un outil de suivi de tickets à ce dépôt. Les modifications faites dans le panneau Tickets y sont synchronisées.",
  "issueProvider.noRepo":
    "Ouvrez un dépôt pour connecter un outil de suivi de tickets.",
  "issueProvider.providerLabel": "Fournisseur",
  "issueProvider.deploymentLabel": "Déploiement",
  "issueProvider.deployment.cloud": "Cloud",
  "issueProvider.deployment.selfHosted": "Auto-hébergé",
  "issueProvider.hostUrlLabel": "URL de l'hôte",
  "issueProvider.hostUrlPlaceholder": "https://…",
  "issueProvider.usernameLabel": "E-mail",
  "issueProvider.usernamePlaceholder": "vous@exemple.com",
  "issueProvider.tokenLabel": "Jeton d'accès",
  "issueProvider.tokenPlaceholder": "Collez un jeton d'accès personnel",
  "issueProvider.scopeHint.github":
    "Utilisez un jeton fin (fine-grained) avec la permission « Issues: Read and write ».",
  "issueProvider.scopeHint.gitlab":
    "Utilisez un jeton avec la portée « api » (ou « read_api » pour une lecture seule).",
  "issueProvider.scopeHint.jira":
    "Le compte du jeton doit avoir la permission « Edit issues » sur le projet cible.",
  "issueProvider.scopeHint.asana":
    "Un jeton d'accès personnel hérite des permissions de votre compte Asana.",
  "issueProvider.openTokenPage": "Où puis-je obtenir un jeton ?",
  "issueProvider.scopeLabel": "Portée",
  "issueProvider.scopePlaceholder": "Sélectionner un dépôt / projet…",
  "issueProvider.loadingContainers": "Chargement des projets disponibles…",
  "issueProvider.connect": "Connecter",
  "issueProvider.connecting": "Connexion en cours…",
  "issueProvider.disconnect": "Déconnecter",
  "issueProvider.invalidToken":
    "Jeton d'accès invalide. Vérifiez le jeton et ses autorisations.",
  "issueProvider.errHostRequired":
    "Une URL d'hôte est requise pour ce fournisseur.",
  "issueProvider.errEmailRequired":
    "Une adresse e-mail est requise pour Jira Cloud.",
  "issueProvider.errVerifyFailed": "Impossible de vérifier le jeton d'accès.",
  "issueProvider.switchHint":
    "La connexion remplace l'outil de suivi actuellement connecté à ce dépôt.",
  "issueProvider.boundTo": "Connecté à {provider}",
  "issueProvider.state.disconnected": "Déconnecté",
  "issueProvider.state.connected": "Connecté",
  "issueProvider.state.error": "Erreur",
  "issueProvider.provider.jira": "Jira",
  "issueProvider.provider.asana": "Asana",
  "issueProvider.provider.gitlab": "GitLab",
  "issueProvider.provider.github": "GitHub",
  "issueProvider.credentialSaved": "Jeton d’accès enregistré {masked}",
  "issueProvider.credentialSavedHint":
    "Enregistré dans le trousseau de votre système.",
  "issueProvider.replaceToken": "Remplacer",
  "issueProvider.cancelReplace": "Conserver le jeton enregistré",
  "issueProvider.reconnecting": "Reconnexion avec le jeton enregistré…",
  "issueProvider.errCredentialRejected":
    "Le jeton enregistré a été refusé. Il a peut-être expiré ou été révoqué. Cliquez sur « Remplacer » et collez-en un nouveau.",
  "issueProvider.errReconnectOffline":
    "Impossible de joindre le fournisseur. Votre jeton enregistré est conservé. Réessayez une fois en ligne.",
  "issueProvider.errTokenNotSaved":
    "Connecté, mais le jeton n'a pas pu être enregistré dans le trousseau. Vous devrez le saisir à nouveau la prochaine fois.",
  "issueProvider.scopeFilterPlaceholder": "Saisissez pour filtrer…",
  "issueProvider.scopeNoMatches": "Aucun projet correspondant",
  "issueOAuth.method.label": "Mode de connexion",
  "issueOAuth.method.oauth": "Se connecter avec {provider} (OAuth)",
  "issueOAuth.method.pat": "Jeton d'accès (PAT)",
  "issueOAuth.clientId.label": "Client ID de l'application OAuth",
  "issueOAuth.clientId.placeholder": "Client ID (facultatif)",
  "issueOAuth.clientId.hint":
    "Auto-hébergé : enregistrez une application OAuth sur votre serveur et collez son Client ID pour vous connecter via OAuth. Laissez vide pour utiliser un jeton d'accès.",
  "issueOAuth.accounts.title": "Comptes connectés",
  "issueOAuth.accounts.none": "Aucun compte {provider} n'est encore connecté.",
  "issueOAuth.accounts.scopes": "Autorisations : {scopes}",
  "issueOAuth.accounts.sharedWith":
    "Aussi utilisé par {count} autre(s) projet(s)",
  "issueOAuth.accounts.use": "Utiliser",
  "issueOAuth.accounts.inUse": "Utilisé",
  "issueOAuth.status.connected": "Connecté",
  "issueOAuth.status.needsReconnect": "Reconnexion nécessaire",
  "issueOAuth.connect": "Se connecter à {provider}",
  "issueOAuth.connectAnother": "Connecter un autre compte",
  "issueOAuth.reconnect": "Se reconnecter",
  "issueOAuth.disconnectAccount": "Déconnecter le compte",
  "issueOAuth.disconnect.confirm":
    "Déconnecter {account} ? ADGitter oubliera cette connexion.",
  "issueOAuth.disconnect.affects":
    "D'autres projets utilisent ce compte et devront se reconnecter :",
  "issueOAuth.disconnect.revokeManual":
    "ADGitter n'a pas pu révoquer l'accès chez {provider}. Pour le supprimer complètement, révoquez ADGitter dans les paramètres de votre compte {provider}.",
  "issueOAuth.flow.deviceTitle": "Saisissez ce code sur {provider}",
  "issueOAuth.flow.deviceHelp":
    "Copiez le code, puis ouvrez la page et collez-le.",
  "issueOAuth.flow.copyOpen": "Copier et ouvrir",
  "issueOAuth.flow.copied": "Code copié",
  "issueOAuth.flow.browserTitle": "En attente d'autorisation",
  "issueOAuth.flow.browserHelp":
    "Terminez la connexion à {provider} dans votre navigateur. Cet écran se met à jour automatiquement.",
  "issueOAuth.flow.reopen": "Rouvrir le navigateur",
  "issueOAuth.flow.waiting": "En attente d'autorisation…",
  "issueOAuth.flow.expired": "Le code a expiré. Recommencez.",
  "issueOAuth.boundVia": "Connecté en tant que",
  "issueOAuth.issue.reconnect":
    "Votre connexion à {provider} n'est plus valide. Veuillez vous reconnecter.",
  "issueOAuth.issue.permission":
    "{provider} a refusé l'accès. Soit un administrateur de l'organisation n'a pas encore approuvé ADGitter, soit ce compte ne voit pas le dépôt ou le projet choisi. Vérifiez les deux, ou utilisez plutôt un jeton d'accès.",
  "issueOAuth.issue.generic": "Connexion à {provider} impossible. Réessayez.",
  "issueOAuth.usePatInstead": "Utiliser plutôt un jeton d'accès",
  "issueOAuth.siteInaccessible":
    "Ce compte ne peut pas accéder à {site}. Connectez un compte qui y a accès ou vérifiez l'URL du site.",
  "issueOAuth.privacy":
    "Pour Jira et Asana, le jeton transite une seule fois par le serveur d'ADGitter, uniquement pour l'échange. Le serveur ne le stocke jamais.",
  "error.OAUTH_NOT_CONFIGURED":
    "La connexion OAuth n'est pas disponible dans cette version. Utilisez plutôt un jeton d'accès.",
  "issue.empty.needsReconnect":
    "Votre connexion à l'outil de suivi de tickets de ce dépôt n'est plus valide. Reconnectez-vous dans [[Paramètres → Panneau des tickets]].",
  "issue.empty.siteInaccessible":
    "Le compte connecté ne peut pas accéder au site Jira de ce dépôt. Connectez un autre compte dans [[Paramètres → Panneau des tickets]].",
  "issue.empty.permissionDenied":
    "L'outil de suivi de tickets a refusé l'accès. Soit un administrateur de l'organisation n'a pas encore approuvé ADGitter, soit ce compte ne voit pas les tickets de ce dépôt — vérifiez qu'ils sont activés. Vous pouvez aussi utiliser un jeton d'accès dans [[Paramètres → Panneau des tickets]].",
  "firstUse.issue.oauth.intro":
    "Connectez-vous avec {provider}, sans créer de jeton. Ouvrez Paramètres → Panneau des tickets et choisissez OAuth. Les étapes de jeton ci-dessous servent quand OAuth est bloqué, et pour les serveurs auto-hébergés.",
  "error.REPO_NOT_FOUND": "Dépôt introuvable",
  "error.INVALID_PATH": "Chemin invalide",
  "error.GIT_ERROR": "Erreur Git",
  "error.IO_ERROR": "Erreur du système de fichiers",
  "error.INTERNAL_ERROR": "Une erreur s'est produite",
  "error.FEATURE_LOCKED": "Cette fonctionnalité nécessite un forfait payant",
  "error.LICENSE_DEVICE_MISMATCH":
    "Cette licence est enregistrée sur un autre appareil — reconnectez-vous pour l'utiliser sur celui-ci",
  "error.LICENSE_EXPIRED":
    "Votre licence a expiré — renouvelez-la pour continuer à utiliser les fonctionnalités payantes",
  "error.NOT_SIGNED_IN": "Connectez-vous pour continuer",
  "error.NO_SUBSCRIPTION": "Aucun abonnement trouvé",
  "error.CONFLICT": "Conflit",
  "error.OPERATION_IN_PROGRESS":
    "Terminez ou abandonnez d’abord le {op} en cours",
  "error.UNTRACKED_WOULD_BE_OVERWRITTEN":
    "Des fichiers non suivis seraient écrasés : {paths}. Déplacez-les, supprimez-les ou validez-les, puis réessayez.",
  "error.REMOTE_UPSTREAM_MISMATCH":
    "Cette branche locale suit une autre branche distante",
  "error.MERGE_COMMIT_IN_RANGE":
    "Impossible de réécrire l'historique à travers un commit de fusion",
  "error.INVALID_OPERATION": "Opération impossible",
  "error.PUSH_REJECTED":
    "Le dépôt distant a refusé le push — récupérez d'abord ses nouveaux commits (pull), puis poussez à nouveau",
  "error.AUTH_REQUIRED":
    "Ce dépôt distant demande une authentification. Ajoutez un jeton d'accès dans Réglages → Général → Jeton d'accès (ou dans la fenêtre de clonage), ou configurez une clé SSH.",
  "error.AUTH_FAILED":
    "Le dépôt distant a refusé vos identifiants. Vérifiez que le jeton d'accès est correct, n'a pas expiré et dispose des droits nécessaires, ou que votre clé SSH est enregistrée auprès de l'hébergeur.",
  "error.PERMISSION_DENIED":
    "Aucune autorisation sur ce dépôt distant — vérifiez que le jeton d'accès peut écrire dans ce dépôt",
  "error.REMOTE_NOT_FOUND":
    "Dépôt distant introuvable — vérifiez l'URL distante (un dépôt privé apparaît ainsi à un jeton qui n'y a pas accès)",
  "error.NETWORK_ERROR":
    "Impossible de joindre le dépôt distant — vérifiez votre connexion Internet, proxy ou VPN, puis réessayez",
  "error.LOCKED":
    "Un autre processus Git utilise ce dépôt — attendez qu'il se termine (ou supprimez le fichier .lock resté en place), puis réessayez",
  "error.UNCOMMITTED_CHANGES":
    "Cette opération écraserait vos modifications non validées. Committez-les ou mettez-les de côté (stash), puis réessayez.",
  "error.ALREADY_EXISTS": "Ce nom existe déjà",
  "error.INVALID_NAME": "Nom invalide",
  "error.FILE_ACCESS_DENIED":
    "Accès refusé à un fichier local — vérifiez les autorisations du dossier",
  "error.FILE_NOT_FOUND": "Fichier ou dossier introuvable",
  "error.DISK_FULL":
    "Le disque est plein. Libérez de l'espace, puis réessayez.",
  "error.TRACKER_AUTH":
    "Le gestionnaire de tickets a refusé le jeton d'accès. Vérifiez-le dans Réglages → Panneau des tickets.",
  "error.TRACKER_RATE_LIMIT":
    "Le gestionnaire de tickets limite les requêtes en ce moment. Réessayez dans un instant.",
  "error.conflict":
    "{short} est en conflit avec la cible — résolvez-le manuellement ou annulez l'opération.",
  "toolbar.issues": "Tickets",
  "issue.search": "Rechercher des tickets…",
  "issue.backToList": "Retour à la liste des tickets",
  "issue.overflow": "Plus d'actions",
  "issue.refresh": "Actualiser depuis le fournisseur",
  "issue.lockedUpsell": "Le suivi des tickets nécessite le forfait Advance.",
  "issue.boundBranch": "Branche associée",
  "issue.linkedBranches": "Branches liées",
  "issue.empty.title": "Tickets",
  "issue.empty.pick": "Choisissez un ticket à ouvrir.",
  "issue.empty.none": "Ce projet ne contient encore aucun ticket.",
  "issue.empty.projectsFailed": "Impossible de charger les projets.",
  "issue.empty.retryProjects": "Réessayer",
  "issue.empty.pickProject": "Choisissez un projet pour afficher ses tickets.",
  "issue.empty.noMatch": "Aucun ticket ne correspond à votre recherche.",
  "issue.empty.unbound":
    "Aucun outil de suivi de tickets n'est connecté à ce dépôt. Connectez-en un dans [[Paramètres → Panneau des tickets]].",
  "issue.empty.credentialMissing":
    "Le jeton d'accès de l'outil de suivi de tickets de ce dépôt est introuvable. Saisissez-le à nouveau dans [[Paramètres → Panneau des tickets]].",
  "issue.empty.loadFailed":
    "Impossible de charger les tickets. Vérifiez votre connexion, ou le jeton dans [[Paramètres → Panneau des tickets]].",
  "issue.hoursUnit": "h",
  "issue.status.created": "Créé",
  "issue.status.in_progress": "En cours",
  "issue.status.done": "Terminé",
  "issue.status.rejected": "Rejeté",
  "issue.field.project": "Projet",
  "issue.field.status": "Statut",
  "issue.field.labels": "Labels",
  "issue.field.assignee": "Assigné",
  "issue.field.due": "Échéance",
  "issue.field.milestone": "Jalon",
  "issue.field.spend": "Dépensé",
  "issue.field.cost": "Coût",
  "issue.dueStart": "Début",
  "issue.dueEnd": "Fin",
  "issue.dueInvalid":
    "La date de début doit être antérieure ou égale à la date de fin.",
  "issue.noAssignee": "Non assigné",
  "issue.noMilestone": "Aucun jalon",
  "issue.noProject": "Aucun projet",
  "issue.addLabel": "Ajouter un label",
  "issue.spendLockedHint": "Modifiable en cours de traitement",
  "issue.field.unsupportedHint": "Non pris en charge par ce tracker : {reason}",
  "issue.field.caveatHint": "À noter : {reason}",
  "issue.field.caveatDestructive":
    "Attention — cela supprime des données : {reason}",
  "issue.error.saveFailed":
    "Impossible d'enregistrer cette modification, elle a été annulée : {reason}",
  "issue.error.refreshFailed": "Impossible d'actualiser ce ticket : {reason}",
  "issue.error.actionFailed":
    "L'action n'a pas été entièrement effectuée : {reason}",
  "issue.action.new": "Nouveau…",
  "issue.action.reject": "Rejeter",
  "issue.action.start": "Démarrer",
  "issue.action.startNewBranch": "Nouvelle branche et démarrer",
  "issue.action.startJustGo": "Démarrer sans branche",
  "issue.action.withdraw": "Retirer",
  "issue.action.done": "Terminé",
  "issue.action.doneUpdateSpent": "Saisir le temps passé et clôturer",
  "issue.action.doneJustClose": "Clôturer sans saisir de temps",
  "issue.action.reopen": "Rouvrir",
  "issue.rejectedReason": "Rejeté : {reason}",
  "issue.comments.title": "Commentaires",
  "issue.comments.empty": "Aucun commentaire pour le moment.",
  "issue.comments.placeholder": "Écrire un commentaire…",
  "issue.comments.mentionUsers": "Personnes",
  "issue.comments.mentionIssues": "Tickets",
  "issue.comments.mentionNone": "Aucun résultat",
  "issue.comments.send": "Envoyer",
  "issue.composer.title": "Nouvelle branche et démarrer",
  "issue.composer.type": "Type",
  "issue.composer.desc": "Description courte",
  "issue.composer.preview": "Nom de la branche",
  "issue.composer.confirm": "Créer et checkout",
  "issue.composer.invalid":
    "Saisissez une description pour créer un nom de branche valide.",
  "issue.reject.title": "Rejeter le ticket",
  "issue.reject.prompt":
    "Saisissez un motif. Il sera enregistré sur le ticket.",
  "issue.reject.placeholder": "Raison…",
  "issue.reject.confirm": "Rejeter",
  "issue.reject.required": "Une raison est requise.",
  "issue.new.title": "Nouveau ticket",
  "issue.new.titleField": "Titre",
  "issue.new.project": "Projet",
  "issue.new.labels": "Labels (séparés par des virgules)",
  "issue.new.projectFixed":
    "Défini par le fournisseur — les tickets appartiennent à ce dépôt.",
  "issue.new.labelsPick": "Sélection rapide",
  "issue.new.labelsNone": "Ce dépôt n'a pas encore d'étiquettes.",
  "issue.new.description": "Description",
  "issue.new.descriptionHint":
    "Markdown — @ mentionne une personne, # lie un ticket",
  "issue.new.confirm": "Créer",
  "integration.createMr": "Créer une demande de fusion",
  "integration.createIssue": "Créer un ticket",
  "integration.noToken":
    "Pour créer des demandes de fusion ou des tickets, définissez une URL distante HTTPS et un jeton d'accès dans Paramètres → Général.",
  "integration.composeMr": "Nouvelle demande de fusion",
  "integration.composeIssue": "Nouveau ticket",
  "integration.titleField": "Titre",
  "integration.target": "Fournisseur",
  "integration.targetBranch": "Branche cible",
  "integration.creating": "Création en cours…",
  "integration.created": "Créé :",
  "integration.authError":
    "Échec de l'authentification. Vérifiez le jeton d'accès dans Paramètres → Général.",
  "integration.failed": "La requête a échoué. Réessayez.",
  "branchEdit.title": "Modifier la branche",
  "search.scopeLabel": "Portée de la recherche",
  "graph.commitLabel": "Sélectionner ou déplacer le commit {sha}",
  "graph.commitHint":
    "Cliquez pour sélectionner · glissez sur une branche/un commit pour cherry-pick ou réorganiser",
  "graph.mergeHint": "Glissez sur une autre tête de branche pour fusionner",
  "graph.crownHint":
    "Cliquez pour sélectionner HEAD · glissez sur un commit pour réinitialiser (Shift = réinitialisation forcée, {mod} = réinitialisation douce)",
  "graph.crownLabel": "Sélectionner ou déplacer HEAD",
  "graph.newCommit": "Nouveau commit",
  "menu.dismiss": "Fermer le menu",
  "colorPicker.sv": "Saturation et valeur",
  "colorPicker.hue": "Teinte",
  "colorPicker.hex": "Hex",
  "clone.title": "Cloner le dépôt",
  "diff.close": "Fermer le diff",
  "diff.title": "Diff de fichier",
  "branchesPanel.filter": "filtrer",
  "branchesPanel.localHint":
    "Cliquez pour sélectionner, double-cliquez pour extraire {name}",
  "branchesPanel.cannotDeleteCurrent":
    "Impossible de supprimer la branche actuelle",
  "branchesPanel.delete": "Supprimer",
  "branchesPanel.remoteHint":
    "Double-cliquez ou clic droit pour extraire {name}",
  "branchesPanel.remoteTag": "distante",
  "branchesPanel.deleteTag": "Supprimer le tag",
  "branchesPanel.newTagPlaceholder": "Nouveau tag (à HEAD)",
  "branchesPanel.branchesHeading": "Branches",
  "branchesPanel.tagsHeading": "Tags",
  "themeStore.previewSubject": "objet du commit",
  "tutorial.hint.info": "Cliquez sur Suivant pour continuer.",
  "tutorial.hint.busy": "Préparation…",
  "tutorial.welcome.title": "Bienvenue dans ADGitter",
  "tutorial.welcome.body":
    "Fusionnez, rebasez, cherry-pickez et resetez par glisser-déposer dans le graphe de commits. Cette visite utilise un dépôt d'entraînement : vos projets ne sont pas affectés.",
  "tutorial.choose.title": "Faire la visite ?",
  "tutorial.choose.body":
    "Apprenez chaque geste sur un dépôt d'entraînement (environ 10 minutes), ou passez directement à ADGitter. Vous pourrez le rejouer depuis le menu du compte.",
  "tutorial.createDemo.title": "Créer un dépôt d'entraînement",
  "tutorial.createDemo.body":
    "ADGitter va créer un petit dépôt de démonstration dans son dossier de données. Vos dépôts et votre compte ne sont pas affectés. Cliquez sur « Créer la démo » pour commencer.",
  "tutorial.createDemo.hint": "Cliquez sur Créer la démo pour continuer.",
  "tutorial.createDemo.primary": "Créer la démo",
  "tutorial.tourGraph.title": "Lire le graphe",
  "tutorial.tourGraph.body":
    "Chaque ligne est un commit, le plus récent en haut. Les voies colorées montrent où les branches se séparent et fusionnent. Ce dépôt contient déjà une branche secondaire fusionnée et une version taguée.",
  "tutorial.tourCommit.title": "Un commit",
  "tutorial.tourCommit.body":
    "Chaque cercle est un commit. Là où deux voies se rejoignent, le commit est une fusion, par exemple « Merge branch 'docs/intro' ». Cliquez sur un commit pour le sélectionner et voir ses détails.",
  "tutorial.tourBranch.title": "Pastilles de branche",
  "tutorial.tourBranch.body":
    "La pastille colorée à côté d'un commit est une branche. Cliquez pour la sélectionner, double-cliquez pour faire un checkout, ou glissez-la sur votre branche actuelle pour fusionner. La petite étiquette v0.0.1 est un tag.",
  "tutorial.tourHead.title": "La couronne HEAD",
  "tutorial.tourHead.body":
    "La couronne indique HEAD, le commit sur lequel vous êtes. Glissez-la sur un commit plus ancien pour y réinitialiser votre branche.",
  "tutorial.tourHandle.title": "La poignée de fusion",
  "tutorial.tourHandle.body":
    "Survolez la pointe d'une branche : une petite poignée ronde apparaît au-dessus. Faites glisser cette poignée sur la pointe d'une autre branche pour fusionner les deux.",
  "tutorial.firstCommit.title": "Faire votre premier commit",
  "tutorial.firstCommit.body":
    "ADGitter a ajouté quelques fichiers à la démo. Ouvrez le panneau « Fichiers modifiés », survolez chaque fichier et appuyez sur son bouton « + » pour l'indexer, puis saisissez un message et validez.",
  "tutorial.firstCommit.hint":
    "Survolez un fichier et appuyez sur son bouton « + » pour l'indexer, puis faites le commit.",
  "tutorial.seedHistory.title": "Un historique plus fourni",
  "tutorial.seedHistory.body":
    "ADGitter a ajouté des commits, trois branches et deux tags pour vous entraîner. Jetez un œil, puis cliquez sur « Suivant ».",
  "tutorial.selectCommit.title": "Sélectionner un commit",
  "tutorial.selectCommit.body":
    "Cliquez sur un commit pour le sélectionner et ouvrir ses détails. La plupart des gestes commencent par une sélection.",
  "tutorial.selectCommit.hint": "Cliquez sur un commit dans le graphe.",
  "tutorial.selectMany.title": "Sélectionner plusieurs commits",
  "tutorial.selectMany.body":
    "Tracez un cadre autour de deux commits ou plus en partant d'une zone vide, ou maintenez {mod} et cliquez sur des commits. Les commits sélectionnés sont déplacés ou copiés ensemble.",
  "tutorial.selectMany.hint": "Sélectionnez au moins deux commits par zone.",
  "tutorial.mergeDrag.title": "Fusionner par glisser-déposer",
  "tutorial.mergeDrag.body":
    "Survolez l'extrémité de feature/login jusqu'à l'apparition de la poignée ronde, glissez-la sur main, puis confirmez.",
  "tutorial.mergeDrag.hint":
    "Faites glisser la poignée ronde de feature/login sur main.",
  "tutorial.branchSelect.title": "Sélectionner une branche",
  "tutorial.branchSelect.body":
    "Cliquez sur la pastille feature/theme pour sélectionner toute la branche. Vous la rebaserez à l'étape suivante.",
  "tutorial.branchSelect.hint": "Cliquez sur la pastille feature/theme.",
  "tutorial.rebase.title": "Rebaser une branche",
  "tutorial.rebase.body":
    "Glissez feature/theme sur main pour rejouer ses commits par-dessus main, puis confirmez.",
  "tutorial.rebase.hint": "Faites glisser feature/theme sur la pastille main.",
  "tutorial.cherryPick.title": "Cherry-pick d'un commit",
  "tutorial.cherryPick.body":
    "Cliquez sur le commit « Try faster render » de la branche experiment, puis maintenez Alt (⌥ sur Mac) et faites-le glisser sur la pastille main. Une copie de ce seul commit atterrit sur main.",
  "tutorial.cherryPick.hint":
    "Faites glisser « Try faster render » sur la pastille main en maintenant Alt.",
  "tutorial.undo.title": "Annuler la dernière opération",
  "tutorial.undo.body":
    "Cliquez sur « Annuler » dans la barre d'outils pour annuler la dernière opération (le cherry-pick). Il n'y a pas de rétablissement.",
  "tutorial.undo.hint": "Cliquez sur le bouton Annuler dans la barre d'outils.",
  "tutorial.reset.title": "Réinitialiser avec la couronne HEAD",
  "tutorial.reset.body":
    "Glissez la couronne HEAD sur un commit plus ancien de main, puis confirmez. Un simple glisser fait un reset mixed ; maintenez Maj pour hard (supprime les modifications) ou {mod} pour soft.",
  "tutorial.reset.hint":
    "Faites glisser la couronne sur un commit plus ancien de main.",
  "tutorial.undoReset.title": "Annuler le reset",
  "tutorial.undoReset.body":
    "Cliquez sur « Annuler » pour ramener main à sa position précédente.",
  "tutorial.undoReset.hint":
    "Cliquez sur le bouton Annuler dans la barre d'outils.",
  "tutorial.checkout.title": "Faire un checkout d'une branche",
  "tutorial.checkout.body":
    "Double-cliquez sur la pastille feature/theme pour basculer dessus. La couronne se déplace sur cette branche.",
  "tutorial.checkout.hint": "Double-cliquez sur la pastille feature/theme.",
  "tutorial.openDetail.title": "Ouvrir les détails d'un commit",
  "tutorial.openDetail.body":
    "Cliquez sur le commit « Add config ». Ses détails listent les fichiers modifiés, dont secrets.env, qui n'aurait jamais dû être validé.",
  "tutorial.openDetail.hint": "Cliquez sur le commit « Add config ».",
  "tutorial.purge.title": "Supprimer un fichier de l'historique",
  "tutorial.purge.body":
    "Dans le panneau de détails, survolez secrets.env et appuyez sur le bouton corbeille (« Supprimer le fichier de l'historique »), puis confirmez. Ce commit et tous les suivants sont réécrits.",
  "tutorial.purge.hint":
    "Survolez secrets.env et appuyez sur son bouton corbeille.",
  "tutorial.addFile.title": "Ajouter un fichier à un ancien commit",
  "tutorial.addFile.body":
    "Un modèle sûr, secrets.example.env, se trouve maintenant dans votre dossier de travail. Dans le panneau de détails, appuyez sur « Ajouter un fichier », choisissez secrets.example.env dans la liste, puis confirmez. Il est ajouté au commit « Add config ».",
  "tutorial.addFile.hint":
    "Appuyez sur « Ajouter un fichier », puis choisissez secrets.example.env dans la liste.",
  "tutorial.reword.title": "Corriger un message de commit",
  "tutorial.reword.body":
    "Le commit « Add drak theme » contient une faute de frappe. Sélectionnez-le, choisissez « Modifier le message de commit » dans son panneau de détails et remplacez-le par « Add dark theme ».",
  "tutorial.reword.hint": "Modifiez le message de « Add drak theme ».",
  "tutorial.pushRejected.title": "Faire un push de votre travail",
  "tutorial.pushRejected.body":
    "Cliquez sur « Push ». Il sera refusé, car vous avez réécrit un historique déjà présent sur le dépôt distant.",
  "tutorial.pushRejected.hint": "Cliquez sur Push dans la barre d'outils.",
  "tutorial.forcePush.title": "Push forcé",
  "tutorial.forcePush.body":
    "Un push forcé remplace la branche distante par la vôtre. Ouvrez le menu des options de push, choisissez « Push forcé » et confirmez. À utiliser avec prudence sur les branches partagées.",
  "tutorial.forcePush.hint":
    "Ouvrez les options de push et choisissez Push forcé.",
  "tutorial.logIntro.title": "Log Anytime",
  "tutorial.logIntro.body":
    "Tant qu'ADGitter est ouvert, Log Anytime enregistre des instantanés de votre dossier de travail sur une branche dédiée, pour ne pas perdre le travail non validé.",
  "tutorial.logOn.title": "Activer Log Anytime",
  "tutorial.logOn.body":
    "Cliquez sur le bouton Log Anytime dans la barre d'outils. Un point rouge clignotant indique que l'enregistrement est en cours.",
  "tutorial.logOn.hint": "Cliquez sur le bouton Log Anytime.",
  "tutorial.logSim.title": "Les instantanés apparaissent",
  "tutorial.logSim.body":
    "ADGitter a ajouté quelques instantanés d'exemple. Ils apparaissent sur la branche adgitter-log dans le graphe.",
  "tutorial.logOff.title": "Le désactiver",
  "tutorial.logOff.body":
    "Cliquez une nouvelle fois sur le bouton Log Anytime pour arrêter l'enregistrement. Le point rouge disparaît.",
  "tutorial.logOff.hint": "Cliquez de nouveau sur le bouton Log Anytime.",
  "tutorial.theme.title": "Choisir un thème",
  "tutorial.theme.body":
    "Ouvrez Paramètres (icône d'engrenage) → Personnalisation, appliquez un thème de graphe et cliquez sur « OK ».",
  "tutorial.theme.hint":
    "Ouvrez Paramètres, appliquez un autre thème, puis cliquez sur OK.",
  "tutorial.issueBranch.title": "Créer une branche depuis un ticket",
  "tutorial.issueBranch.body":
    "Ouvrez le panneau Tickets et créez une branche à partir d'un ticket. ADGitter nomme et lie la branche pour vous. Ces tickets d'exemple ne sont envoyés nulle part.",
  "tutorial.issueBranch.hint":
    "Ouvrez Tickets et créez une branche pour un ticket.",
  "tutorial.issueStatus.title": "Garder le ticket à jour",
  "tutorial.issueStatus.body":
    "Pendant que vous travaillez, changez le statut du ticket, par exemple en En cours, sans quitter ADGitter.",
  "tutorial.issueStatus.hint": "Changez le statut du ticket dans le panneau.",
  "tutorial.finish.title": "Tout est prêt",
  "tutorial.finish.body":
    "Le dépôt de démonstration va maintenant être supprimé. Un court guide vous montre ensuite comment ouvrir votre dépôt, connecter un dépôt distant et créer des jetons d'accès.",
  "tutorial.finish.primary": "Commencer à utiliser ADGitter",
};

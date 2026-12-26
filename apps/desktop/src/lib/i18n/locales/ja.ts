import type { Catalog } from "../messages";

// Japanese (日本語) — full translation of the en source. Keys mirror `en`
// exactly; ${…} placeholders are preserved verbatim.
export const ja: Catalog = {
  "common.cancel": "キャンセル",
  "common.confirm": "確認",
  "common.ok": "OK",
  "common.create": "作成",
  "common.reset": "リセット",
  "common.dismiss": "閉じる",
  "topbar.repoFallback": "リポジトリ",
  "topbar.searchScope": "このプロジェクト",
  "topbar.settings": "設定",
  "topbar.account": "アカウント",
  "topbar.back": "リポジトリ一覧に戻る",
  "search.placeholder": "コミット、ブランチ、タグを検索…",
  "search.noResults": "一致する項目がありません",
  "search.scope.commits": "コミット",
  "search.scope.message": "メッセージ",
  "search.scope.author": "作成者",
  "search.scope.hash": "ハッシュ",
  "search.scope.time": "日時",
  "search.scope.branch": "ブランチ",
  "search.scope.tag": "タグ",
  "search.placeholder.commits": "コミットを検索…",
  "search.placeholder.message": "コミットメッセージを検索…",
  "search.placeholder.author": "作成者名またはメールアドレスを検索…",
  "search.placeholder.hash": "コミットハッシュを検索…",
  "search.placeholder.time": "日付を検索（例: 2026-08、2026-08-19）…",
  "search.placeholder.branch": "ブランチを検索…",
  "search.placeholder.tag": "タグを検索…",
  "logAnytime.enable": "Log Anytime を有効化",
  "logAnytime.desc":
    "ADGitter の起動中、作業ツリーのスナップショットを一定間隔で専用ブランチに保存します。",
  "logAnytime.branch": "ログブランチ",
  "logAnytime.interval": "スナップショット間隔",
  "logAnytime.minutes": "分",
  "logAnytime.paidSection":
    "バックグラウンド実行とスナップショット統合（Advance+）",
  "logAnytime.background": "バックグラウンドで実行",
  "logAnytime.periodicSquash": "定期的なスナップショット統合",
  "logAnytime.autoPush": "自動プッシュ",
  "logAnytime.backgroundAutoPush": "バックグラウンド実行時に自動プッシュ",
  "logAnytime.locked": "Advance プランが必要です",
  "logAnytime.compactNow": "今すぐ統合",
  "logAnytime.compacting": "統合中…",
  "logAnytime.compactDone": "スナップショットを統合しました。",
  "logAnytime.compactNoop": "統合するスナップショットはありません。",
  "logAnytime.compactFailed":
    "スナップショットを統合できませんでした。しばらくしてから再試行してください。",
  "logAnytime.noRepo": "Log Anytime を設定するにはリポジトリを開いてください。",
  "crash.title": "問題が発生しました",
  "crash.body":
    "ADGitter で予期しないエラーが発生しました。リポジトリには影響ありません。再読み込みして続行してください。",
  "crash.reported": "診断レポートを送信しました。",
  "crash.reload": "再読み込み",
  "crash.dismiss": "閉じる",
  "user.language": "言語",
  "user.upgrade": "アップグレード",
  "user.logout": "ログアウト",
  "user.replayTutorial": "チュートリアルをもう一度見る",
  "user.signIn": "サインイン",
  "user.signingIn": "ブラウザで続行してください…",
  "user.signedOut": "サインインしていません",
  "user.signInUnavailable": "サインインできません",
  "user.planCurrent": "現在のプラン：{plan}",
  "user.planTrialDays": "現在のプラン：{plan}（無料体験中・残り {n} 日）",
  "user.planTrialLastDay": "現在のプラン：{plan}（無料体験中・最終日）",
  "user.manageSubscription": "サブスクリプションを管理",
  "user.manageSubscriptionTitle":
    "ブラウザで開きます：解約、支払い方法の変更、請求書の確認",
  "portal.noSubscription":
    "このアカウントのサブスクリプションが見つかりません。",
  "welcome.greeting": "ようこそ",
  "welcome.greetingName": "ようこそ、{name} さん",
  "welcome.newOpen": "新規 / 開く",
  "welcome.removeRecent": "最近の項目から削除",
  "tutorialUi.dialogLabel": "インタラクティブチュートリアル",
  "tutorialUi.progressLabel": "ステップ {index} / {total}",
  "tutorialUi.back": "戻る",
  "tutorialUi.next": "次へ",
  "tutorialUi.continue": "続行",
  "tutorialUi.retry": "再試行",
  "tutorialUi.working": "処理中…",
  "tutorialUi.blockedHint":
    "操作できるのはハイライトされた部分だけです。カードの手順に従ってください。",
  "tutorialUi.exit": "チュートリアルを終了",
  "tutorialUi.exitConfirmTitle": "チュートリアルを終了しますか？",
  "tutorialUi.exitConfirmBody":
    "デモ用リポジトリは削除されます。チュートリアルはアカウントメニューからいつでもやり直せます。",
  "tutorialUi.exitKeep": "続ける",
  "tutorialUi.exitConfirm": "終了",
  "welcomeTour.title": "ADGitter へようこそ",
  "welcomeTour.intro":
    "ジェスチャーで操作する Git クライアントです。できることをご紹介します。",
  "welcomeTour.graph.title": "触れて操作できるグラフ",
  "welcomeTour.graph.body":
    "履歴全体をレーンごとに見やすいマップで表示します。クリック、範囲選択、ドラッグをその場で行えます。",
  "welcomeTour.drag.title": "ドラッグでマージ、リベース、チェリーピック",
  "welcomeTour.drag.body":
    "ブランチやコミットを別のものにドロップして、確認するだけです。",
  "welcomeTour.undo.title": "ワンクリックで元に戻す",
  "welcomeTour.undo.body":
    "マージ、リベース、リセットをワンクリックで取り消せます。",
  "welcomeTour.surgery.title": "履歴の修正",
  "welcomeTour.surgery.body":
    "コミットすべきでなかったファイルの削除、追加し忘れたファイルの追加、古いコミットメッセージの修正ができます。",
  "welcomeTour.logAnytime.title": "Log Anytime",
  "welcomeTour.logAnytime.body":
    "作業を自動でスナップショットし、任意の時点に戻れます。",
  "welcomeTour.themes.title": "テーマ",
  "welcomeTour.themes.body":
    "テーマストアでグラフの色やスタイルを変更できます。",
  "welcomeTour.issues.title": "課題トラッカーを内蔵",
  "welcomeTour.issues.body":
    "Jira、Asana、GitLab、GitHub を接続すると、課題からブランチを作成し、作業しながら課題を更新できます。",
  "welcomeTour.next": "次へ",
  "welcomeTour.back": "戻る",
  "welcomeTour.pageLabel": "{page} / {total} ページ",
  "welcomeTour.choiceTitle": "どのように始めますか？",
  "welcomeTour.startTitle": "インタラクティブチュートリアルを始める",
  "welcomeTour.startBody":
    "デモリポジトリで各ジェスチャーを練習します。自分のプロジェクトには影響しません。",
  "welcomeTour.directTitle": "ADGitter をそのまま使う",
  "welcomeTour.directBody":
    "チュートリアルをスキップします。アカウントメニューからいつでもやり直せます。",
  "firstUse.title": "はじめに",
  "firstUse.pageLabel": "{page} / {total} ページ",
  "firstUse.next": "次へ",
  "firstUse.back": "戻る",
  "firstUse.close": "閉じる",
  "firstUse.repo.title": "リポジトリから始める",
  "firstUse.repo.intro":
    "ADGitter はローカルフォルダーの Git リポジトリを扱います。ようこそ画面から始めましょう。",
  "firstUse.repo.createTitle": "空のリポジトリを作成する",
  "firstUse.repo.createBody":
    "「新規 / 開く」をクリックし、まだ Git リポジトリではないフォルダーを選んで「作成」をクリックします。",
  "firstUse.repo.openTitle": "既存のリポジトリを開く",
  "firstUse.repo.openBody":
    "「新規 / 開く」をクリックして Git リポジトリがあるフォルダーを選ぶか、最近のプロジェクトをクリックします。",
  "firstUse.remote.title": "リモートに接続する",
  "firstUse.remote.intro":
    "GitHub、GitLab、Bitbucket、Azure DevOps 上のリモートリポジトリは、コミットをバックアップし共有する場所です。",
  "firstUse.remote.cloneTitle": "リモートから始める",
  "firstUse.remote.cloneBody":
    "「新規 / 開く」で「リモートリポジトリをクローン」を選び、Git URL を貼り付けて保存先を選びます。リポジトリが非公開の場合はアクセストークンも追加してください。",
  "firstUse.remote.settingsTitle": "ローカルリポジトリにリモートを追加する",
  "firstUse.remote.settingsBody":
    "まず、ご利用のプロバイダーで空のリポジトリを作成します。次に「設定 → 一般 → リモートと認証」を開き、その HTTPS URL とアクセストークンを入力します。",
  "firstUse.remote.sshHint":
    "SSH を使いたい場合は、リモート URL を空のままにしてください。ADGitter が SSH キーで接続します。",
  "firstUse.tokens.title": "個人アクセストークン",
  "firstUse.tokens.intro":
    "個人用アクセストークン（PAT）を使うと、ADGitter はパスワードなしでプッシュ、プル、課題の読み取りができます。プロバイダーのサイトで作成し、ADGitter に貼り付けてください。",
  "firstUse.tokens.where":
    "Git のトークンは「設定 → 一般 → アクセストークン」に入力します。課題トラッカーのトークンは「設定 → 課題パネル」に入力します。",
  "firstUse.tokens.safety":
    "トークンはパスワードと同様に扱ってください。必要な権限だけを与え、有効期限を設定し、共有したりコミットしたりしないでください。",
  "firstUse.tokens.tabGit": "Git プロバイダー",
  "firstUse.tokens.tabIssues": "課題トラッカー",
  "firstUse.tokens.openPage": "トークンのページを開く",
  "firstUse.tokens.scopes": "必要なアクセス権",
  "firstUse.tokens.steps": "作成方法",
  "firstUse.git.github.scopes":
    "クラシックトークン: repo スコープ。きめ細かいトークン: Repository permissions → Contents: Read and write。",
  "firstUse.git.github.steps":
    "Settings → Developer settings → Personal access tokens を開きます。\nGenerate new token を選びます。\n上記のアクセス権を設定してトークンを生成し、コピーします。GitHub は一度しか表示しません。",
  "firstUse.git.gitlab.scopes":
    "read_repository と write_repository スコープ（または api）。",
  "firstUse.git.gitlab.steps":
    "User settings → Access tokens を開き、Add new token を選びます。\n名前を付け、有効期限を設定し、上記のスコープにチェックを入れます。\nトークンを作成してコピーします。",
  "firstUse.git.bitbucket.scopes":
    "Repositories: Write（Read を含む）を持つ Repository Access Token。アプリパスワードは使えなくなりました。",
  "firstUse.git.bitbucket.steps":
    "リポジトリを開き、Repository settings → Security → Access tokens を開きます。\nCreate Repository Access Token を選び、名前を付けます。\nRepositories: Write（Read を含む）にチェックを入れて作成し、トークンをコピーして ADGitter のアクセストークンとして使います。",
  "firstUse.git.azure.scopes": "Code: Read & write。",
  "firstUse.git.azure.steps":
    "User settings → Personal access tokens を開き、New Token を選びます。\n組織と有効期限を選び、Custom defined scopes を選択します。\nCode: Read & write にチェックを入れ、トークンを作成してコピーします。",
  "firstUse.issue.jira.scopes":
    "Atlassian の API トークン（チェックする項目はありません）。アカウントにプロジェクトの課題を編集する権限が必要です。Atlassian のメールアドレスと一緒に使います。",
  "firstUse.issue.jira.steps":
    "Atlassian API tokens ページを開き、Create API token を選びます。\nラベルと有効期限を設定します。\n作成してトークンをコピーします。",
  "firstUse.issue.asana.scopes":
    "個人アクセストークン。Asana アカウントと同じアクセス権を持ちます（チェックする項目はありません）。",
  "firstUse.issue.asana.steps":
    "Asana の開発者コンソールで My apps を開きます。\nCreate new token を選び、名前を付けます。\nトークンをコピーします。",
  "firstUse.issue.gitlab.scopes": "api スコープ。",
  "firstUse.issue.gitlab.steps":
    "User settings → Access tokens を開き、Add new token を選びます。\n名前を付け、有効期限を設定し、api にチェックを入れます。\nトークンを作成してコピーします。",
  "firstUse.issue.github.scopes":
    "きめ細かいトークン: Repository permissions → Issues: Read and write。クラシックトークンの場合は、代わりに repo スコープが必要です。",
  "firstUse.issue.github.steps":
    "Settings → Developer settings → Fine-grained tokens を開き、Generate new token を選びます。\nリポジトリを選択し、Issues: Read and write を設定します。\n生成してトークンをコピーします。",
  "firstUse.done.title": "準備完了です",
  "firstUse.done.body": "リポジトリを開くか作成して始めましょう。",
  "window.lockedUpsell":
    "複数ウィンドウには有料プランが必要です。「設定 → プラン」からアップグレードしてください。",
  "toolbar.branches": "ブランチ & タグ",
  "toolbar.files": "変更されたファイル",
  "toolbar.push": "プッシュ",
  "toolbar.pushOptions": "その他のプッシュオプション",
  "toolbar.forcePush": "強制プッシュ",
  "toolbar.pull": "プル",
  "toolbar.undo": "元に戻す",
  "toolbar.undoBlockedExternal":
    "元に戻せません：このリポジトリは ADGitter の外部で変更されました。ここで変更を行うと、また元に戻せるようになります。",
  "toolbar.logAnytime": "Log Anytime",
  "toolbar.logAnytimeProjects": "バックグラウンドで実行中のプロジェクト",
  "toolbar.logAnytimeRunning": "バックグラウンドで実行中",
  "toolbar.logAnytimeEmpty":
    "バックグラウンドで実行中のプロジェクトはありません",
  "toolbar.logAnytimeLastSnapshot": "前回のスナップショット {time}",
  "toolbar.logAnytimeNoSnapshot": "スナップショットはまだありません",
  "toolbar.logAnytimeError": "エラー: {error}",
  "status.ahead": "先行",
  "status.behind": "遅延",
  "status.signedOut": "未サインイン",
  "status.configUnreadable": "リポジトリ設定を読み込めません",
  "status.configUnreadableHint":
    "adgitter.config.json を読み込めないため、既定の設定を使用しています。元のファイルは {file} にバックアップされました。",
  "status.configUnsavableHint":
    "adgitter.config.json を読み込むこともバックアップすることもできません。このファイルを修正または移動するまで、設定の変更は保存されません。",
  "time.today": "今日",
  "time.yesterday": "昨日",
  "empty.openRepo": "リポジトリを開く",
  "empty.openHint": "ローカルの Git リポジトリを選んで始めましょう。",
  "empty.firstBranch": "最初のブランチを作成",
  "clone.gitUrl": "リモート URL",
  "clone.pat": "個人アクセストークン（PAT）",
  "clone.patHint":
    "非公開の HTTPS リポジトリでは必須です。公開リポジトリや SSH URL の場合は空のままにしてください。",
  "clone.cloning": "クローン中…",
  "clone.recursive": "再帰的にクローン（サブモジュールを含む）",
  "clone.patToggle": "個人アクセストークン（任意）",
  "welcome.cloneRemote": "リモートからクローン",
  "confirm.createRepo":
    "このフォルダーは Git リポジトリではありません。ここに作成しますか？",
  "common.close": "閉じる",
  "files.title": "変更",
  "files.conflicted": "競合中",
  "files.staged": "ステージ済み",
  "files.changed": "変更あり",
  "files.untracked": "未追跡",
  "files.ignored": "無視",
  "files.loading": "読み込み中…",
  "files.clean": "作業ツリーに変更はありません。",
  "files.stage": "ステージ",
  "files.unstage": "ステージ解除",
  "files.discard": "変更を破棄",
  "files.openFile": "既定のエディタで開く",
  "commit.message": "コミットメッセージ",
  "commit.usingAccountEmail":
    "Git の user.email が設定されていません。このコミットの作成者は {email} になります。",
  "commit.usingAccountEmailHow":
    "別のメールアドレスを使うには「設定 → 一般 → Git ID」で設定してください。",
  "commit.title": "新しいコミット",
  "commit.create": "コミット {n}",
  "commit.creating": "コミット中…",
  "commit.commitStaged": "ステージ済み {count} 件をコミット",
  "commit.nothingStaged": "ステージされた変更はありません",
  "commitDetails.filter": "絞り込み",
  "commitDetails.loading": "変更を読み込み中…",
  "commitDetails.noChanges": "ファイルの変更はありません。",
  "commitDetails.history": "ファイル履歴",
  "commitDetails.historyEmpty": "このファイルの履歴はありません。",
  "commitDetails.editMessage": "コミットメッセージを編集",
  "commitDetails.save": "保存",
  "commitDetails.copyBranch": "ブランチ名をコピー（{branch}）",
  "commitDetails.copyHash": "コミットハッシュ全体をコピー（{sha}）",
  "commitDetails.copied": "コピーしました",
  "commitDetails.viewDiff": "差分を表示",
  "commitDetails.purgeFile": "履歴からファイルを削除",
  "commitDetails.linkedIssue": "リンクされた課題を開く",
  "commitDetails.addFile": "ファイルを追加",
  "commitDetails.addFilePickerTitle": "作業ツリーからファイルを選択",
  "commitDetails.addFileEmpty": "作業ツリーに変更されたファイルはありません。",
  "diff.loading": "差分を読み込み中…",
  "diff.none": "差分はありません。",
  "diff.noChanges": "変更はありません。",
  "diff.binary": "バイナリファイル — テキスト差分はありません。",
  "branchEdit.name": "ブランチ名",
  "branchEdit.color": "色",
  "branchEdit.upstream": "上流ブランチ",
  "branchEdit.upstreamNone": "（なし）",
  "branchesPanel.addTag": "ここにタグを追加",
  "branchesPanel.addTagPlaceholder": "タグ名",
  "branchesPanel.edit": "編集",
  "branchesPanel.fork": "ここから分岐",
  "branchesPanel.forkPlaceholder": "新しいブランチ名",
  "branchesPanel.goToIssue": "リンクされた課題へ移動",
  "branchesPanel.noUpstream": "上流ブランチが未設定です",
  "confirmRewrite.note": "この操作は後から取り消せます。",
  "confirmRewrite.messagePlaceholder": "新しいコミットメッセージ",
  "confirmRewrite.chooseBranch": "対象はどのブランチですか？",
  "confirmRewrite.chooseSourceBranch": "マージ元はどのブランチですか？",
  "confirmRewrite.chooseResetTarget":
    "どのブランチ、またはどのコミットにリセットしますか？",
  "general.autoPull": "自動プル",
  "general.off": "オフ",
  "general.warning": "警告",
  "general.beforeCreateBranch": "ブランチ作成前",
  "general.beforePush": "プッシュ前",
  "general.beforeCommit": "コミット前",
  "general.notify": "通知",
  "general.always": "常に",
  "general.autoPullSeconds": "カウントダウン",
  "general.seconds": "秒",
  "autoPull.title": "{before}：リモートからプルしますか？",
  "autoPull.body":
    "「今はしない」はプルせずに続行し、「キャンセル」は操作を中止します。",
  "autoPull.skipped": "プルせずに続行します。",
  "autoPull.cancelled": "操作をキャンセルしました。",
  "autoPull.failed":
    "{before}：プルに失敗したため、操作は実行されませんでした。{reason}",
  "autoPull.conflicted":
    "{before}：プルで競合が発生したため、操作は実行されませんでした。競合を解決してから再試行してください。",
  "autoPull.pending": "先に表示中の自動プルの確認に応答してください。",
  "general.unstaged": "未ステージのファイル",
  "general.undoRedo": "元に戻す履歴",
  "general.times": "ステップ",
  "general.git": "Git",
  "general.dryRun": "ドライラン",
  "general.gitIdentity": "Git ID",
  "general.gitName": "Git 名",
  "general.gitEmail": "Git メールアドレス",
  "general.useProjectEmail": "プロジェクトの Git ID を使用",
  "general.gitEmailHintGlobal": "すべてのリポジトリに適用（~/.gitconfig）",
  "general.gitEmailHintProject":
    "このリポジトリのみ（.git/config）。グローバルの ID より優先されます。",
  "general.useAccountIdentity": "サインイン中のアカウントの Git ID を使用",
  "general.accountIdentityHint":
    "このリポジトリのみ（.git/config）。アカウントの名前とメールアドレスを使用します。",
  "general.accountIdentityNoAccount":
    "アカウントの Git ID を使用するにはサインインしてください",
  "general.identityFallbackHint":
    "名前またはメールアドレスが未設定のため、既定値が使用されます。",
  "general.hideGhosts": "参照されていないコミットを非表示",
  "general.hideGhostsHint":
    "履歴の書き換え後、元に戻すためだけに残っている古いコミット",
  "general.remoteHeading": "リモートと認証",
  "general.remoteUrl": "リモート URL",
  "general.accessToken": "アクセストークン",
  "general.authHint":
    "HTTPS での fetch、pull、push に使用します。パスワードには対応していません。",
  "general.openTokenPage": "トークンはどこで取得できますか？",
  "general.remoteNoRepo":
    "リモート URL とアクセストークンを設定するにはリポジトリを開いてください。",
  "general.remoteOverrideHint":
    "現在のリモート：{url}。URL を入力するとトークン付きでそちらを使用します。空のままにすると現在のリモートを SSH キーで接続します。",
  "panel.resize": "ドラッグしてパネル幅を調整",
  "remote.notHttps":
    "アクセストークンは HTTPS リモートでのみ使用できるため、プッシュ、プル、マージリクエストや課題の作成は無効になっています。リモートを HTTPS URL に変更するか、トークンを削除して SSH を使用してください。",
  "personalize.graphTheme": "グラフテーマ",
  "personalize.textSize": "文字サイズ",
  "personalize.small": "小",
  "personalize.medium": "中",
  "personalize.large": "大",
  "personalize.animations": "アニメーションフィードバック",
  "personalize.animationsHint":
    "コミット、マージ、リベース、チェリーピック時に、新しいコミットの円が元の円から複製されて新しい位置へ移動します。",
  "personalize.preview": "プレビュー",
  "personalize.apply": "適用",
  "personalize.inUse": "使用中",
  "personalize.font": "フォント",
  "personalize.fontSystem": "システム",
  "personalize.fontSans": "サンセリフ",
  "personalize.fontMono": "等幅",
  "personalize.buy": "購入",
  "personalize.owned": "購入済み",
  "personalize.author": "作者",
  "personalize.refreshPurchase": "購入情報を更新",
  "graphTheme.default.description":
    "組み込みのメトロ グラフ — すっきりしたレールと塗りつぶしノード。",
  "graphTheme.midnight.description":
    "深い紺色のキャンバスに、やわらかく明るいレール。夜でも目にやさしい配色です。",
  "shortcut.pressKeys": "キーを押してください…",
  "shortcut.conflict":
    "一部のショートカットが競合しています。保存する前に変更してください。",
  "shortcut.restoreDefaults": "既定値に戻す",
  "shortcut.action.switchHandTool": "ハンドツールの切り替え",
  "shortcut.action.pull": "プル",
  "shortcut.action.push": "プッシュ",
  "shortcut.action.newBranch": "新しいブランチ",
  "shortcut.action.newTag": "新しいタグ",
  "shortcut.action.showBranchPanel": "ブランチパネルを表示",
  "shortcut.action.showTagPanel": "タグパネルを表示",
  "shortcut.action.showSettingPanel": "設定パネルを表示",
  "menu.cherryPickOnto": "{branch} へチェリーピック",
  "menu.revert": "このコミットをリバート",
  "menu.reword": "メッセージを変更…",
  "menu.squash": "1つのコミットにスカッシュ…",
  "menu.resetMixed": "ここへブランチをリセット（mixed）",
  "menu.resetHard": "ここへブランチをリセット（hard）",
  "menu.drop": "このコミットを削除",
  "menu.checkout": "チェックアウト",
  "menu.mergeIntoParent": "{branch} をマージ…",
  "menu.rebaseOntoParent": "{branch} にリベース…",
  "menu.branchCurrent": "{branch}（現在）",
  "menu.checkoutTag": "タグ {tag}",
  "menu.checkoutDetached": "このコミット（{short}、detached）",
  "menu.createBranchHere": "ここにブランチを作成…",
  "menu.createBranchFrom": "{branch} からブランチを作成…",
  "menu.branchProps": "プロパティ…",
  "menu.checkoutRemote": "チェックアウト…",
  "createBranch.title": "ブランチを作成",
  "createBranch.from": "起点",
  "createBranch.name": "ブランチ名",
  "createBranch.placeholder": "feature/my-branch",
  "remoteAdopt.title": "このリモートブランチを追跡しますか？",
  "remoteAdopt.body":
    "ローカルブランチ {branch} には上流がありません。{remote} を追跡するよう設定してチェックアウトしますか？",
  "remoteAdopt.confirm": "上流を設定してチェックアウト",
  "remotePull.title": "プルして同期しますか？",
  "remotePull.body":
    "{branch} は {remote} より {behind} コミット遅れています。今すぐプルしますか？",
  "remotePull.confirm": "プル",
  "remotePull.skip": "今はしない",
  "notice.remoteInSync":
    "{branch} をチェックアウトしました — {remote} と同期済みです。",
  "notice.remoteLocalAhead":
    "{branch} をチェックアウトしました — {remote} より {ahead} コミット進んでおり、プルするものはありません。",
  "notice.remoteDiverged":
    "{branch} をチェックアウトしました。{remote} と分岐しています（{ahead} 進み、{behind} 遅れ）。マージするには手動でプルしてください。",
  "notice.remoteUpstreamSet":
    "{branch} は {remote} を追跡するようになり、チェックアウトされました。",
  "notice.remotePullSkipped":
    "プルしていません — {branch} は依然として {remote} より {behind} コミット遅れています。",
  "remoteCheckout.title": "リモートブランチをチェックアウト",
  "remoteCheckout.body":
    "{name} はリモートブランチです。作業用のローカルブランチを作成しますか？",
  "remoteCheckout.localName": "ローカルブランチ名",
  "remoteCheckout.create": "作成してチェックアウト",
  "remoteCheckout.detached": "detached でチェックアウト",
  "checkoutChoice.title": "チェックアウトするブランチを選択",
  "checkoutChoice.body": "複数のローカルブランチがこのコミットを指しています。",
  "op.revert.title": "コミットをリバート",
  "op.revert.body": "「{subject}」を取り消す新しいコミットを作成します。",
  "op.revert.confirm": "リバート",
  "op.cherryPick.titleOne": "コミットをチェリーピック",
  "op.cherryPick.titleMany": "コミットをチェリーピック",
  "op.cherryPick.body": "{what} を {branch} に適用します。",
  "op.cherryPick.whatOne": "「{subject}」",
  "op.cherryPick.whatMany": "{n} 件のコミット",
  "op.cherryPick.confirm": "チェリーピック",
  "op.reset.title": "リセット（{mode}）",
  "op.reset.body": "{branch} を {short} に移動します。{effect}",
  "op.reset.effectHard": "作業ツリーの変更は破棄されます。",
  "op.reset.effectSoft": "変更は保持され、ステージされたままになります。",
  "op.reset.effectKeep": "変更は作業ツリーに保持されます。",
  "op.reset.confirm": "リセット",
  "graph.resetTip.mixed": "reset --mixed · 変更を保持（ステージ解除）",
  "graph.resetTip.hard": "reset --hard · すべての変更を破棄",
  "graph.resetTip.soft": "reset --soft · 変更を保持（ステージ維持）",
  "graph.rebaseTip": "{branch} を {short} にリベース",
  "graph.backToTop": "一番上に戻る",
  "graph.cherryPickTip":
    "{n} 件のコミットを {short} の新しいブランチにチェリーピック",
  "op.drop.title": "コミットを削除",
  "op.drop.body":
    "「{subject}」を履歴から削除します。以降のコミットは書き換えられます。",
  "op.drop.confirm": "削除",
  "op.reword.title": "コミットメッセージを変更",
  "op.reword.body":
    "下のメッセージを編集します。以降のコミットは書き換えられます。",
  "op.reword.confirm": "メッセージを保存",
  "op.squash.title": "コミットをスカッシュ",
  "op.squash.body":
    "下のメッセージで {n} 件のコミットを 1 つにまとめます。以降のコミットは書き換えられます。",
  "op.squash.confirm": "スカッシュ",
  "op.purgeFile.title": "履歴からファイルを削除",
  "op.purgeFile.body":
    "「{subject}」とこのブランチの以降のすべてのコミットから「{path}」を削除します。これらのコミットはすべて書き換えられます。",
  "op.purgeFile.confirm": "ファイルを削除",
  "op.addFile.title": "コミットにファイルを追加",
  "op.addFile.body":
    "「{subject}」とこのブランチの以降のすべてのコミットに「{path}」を追加します。これらのコミットはすべて書き換えられます。",
  "op.addFile.confirm": "ファイルを追加",
  "op.merge.title": "ブランチをマージ",
  "op.merge.body":
    "{source} を {branch} にマージします（可能な場合はファストフォワード）。",
  "op.merge.confirm": "マージ",
  "op.mergeBranches.body":
    "{source} を {target} にマージします（可能な場合はファストフォワード）。",
  "op.mergeBranches.bodyCheckout":
    "{target} をチェックアウトしてから、{source} をマージします（可能な場合はファストフォワード）。",
  "op.rebase.title": "ブランチをリベース",
  "op.rebase.body":
    "{branch} のコミットを {onto} に再適用します。これによりコミットが書き換えられます。",
  "op.rebase.confirm": "リベース",
  "op.rebaseBranch.body":
    "{branch} のコミットを {onto} に再適用します。これによりコミットが書き換えられます。",
  "op.rebaseBranch.bodyCheckout":
    "{branch} のコミットを {onto} の上に再適用します。現在のブランチと作業ツリーはそのままです。これらのコミットは書き換えられます。",
  "op.cherryPickNewBranch.title": "新しいブランチにチェリーピック",
  "op.cherryPickNewBranch.bodyOne":
    "{short} に新しいブランチを作成し、1件のコミットをチェリーピックします。",
  "op.cherryPickNewBranch.bodyMany":
    "{short} に新しいブランチを作成し、{n} 件のコミットをチェリーピックします。",
  "op.cherryPickNewBranch.confirm": "チェリーピック",
  "op.removeBranch.title": "ブランチを削除",
  "op.removeBranch.body":
    "ブランチ「{name}」を削除します。このブランチにしかないコミットには到達できなくなります。",
  "op.removeBranch.confirm": "ブランチを削除",
  "op.forcePush.title": "強制プッシュ",
  "op.forcePush.body":
    "リモートブランチをローカルの履歴で上書きします。ローカルにないリモートのコミットは失われます。",
  "op.forcePush.confirm": "強制プッシュ",
  "resolve.banner":
    "{short} の適用中に競合が発生しました（{branch} での {op}）。競合ファイルをすべて解決してステージし、「続行」をクリックしてください。",
  "resolve.continue": "続行",
  "resolve.abort": "中止",
  "resolve.stageAllFirst":
    "続行するには競合ファイルをすべてステージしてください。",
  "resolve.abortConfirm.title": "一時停止中の操作を中止しますか？",
  "resolve.abortConfirm.body":
    "操作開始前の状態にすべて復元されます。行った競合解決は破棄されます。",
  "resolve.abortConfirm.confirm": "中止",
  "resolve.bannerExternal":
    "ADGitter の外で開始された {op} が進行中です（{branch} の {short}）— 完了してから続行するか、中止してください。",
  "resolve.stashedNote":
    "未コミットの変更は自動的にスタッシュされ、続行または中止時に復元されます。",
  "resolve.forceDiscard": "一時停止状態を強制破棄",
  "resolve.forceDiscardConfirm.title": "一時停止状態を強制破棄しますか？",
  "resolve.forceDiscardConfirm.body":
    "強制破棄は、操作を始める前の状態（未コミットの変更を含む）にすべて戻します。解決中に行った編集は失われます。中止が失敗し続ける場合にのみ使用してください。",
  "resolve.forceDiscardConfirm.confirm": "強制破棄",
  "resolve.stashHint":
    "変更はスタッシュ（{oid}）に保存されています。`git stash pop` で復元してください。",
  "resolve.finishedWarning": "{op} は完了しましたが：{message}",
  "notice.pauseDiscarded": "一時停止状態を破棄しました。",
  "notice.forceAborted":
    "{branch} 上の {op} を始める前の状態に戻しました。未コミットの変更も復元されました。",
  "resolve.forceDiscardWarning":
    "強制破棄は問題を残して完了しました：{warnings}",
  "branch.head": "HEAD",
  "notice.undid": "{op} を元に戻しました",
  "notice.nothingToUndo": "元に戻す操作はありません",
  "notice.pulled": "上流からプルしました",
  "notice.pushed": "上流にプッシュしました",
  "notice.forcePushed": "上流に強制プッシュしました",
  "notice.dryRunPush": "ドライラン — プッシュをスキップしました",
  "notice.dryRunPull": "ドライラン — プルをスキップしました",
  "notice.commitInFiles":
    "「ファイル」パネルで変更をステージしてコミットしてください。",
  "notice.reset": "{short} へリセット（{mode}）しました。",
  "notice.purged": "{path} を履歴から削除しました。",
  "notice.addedFile": "{path} を履歴に追加しました。",
  "notice.squashed": "{n} 件のコミットを1つにスカッシュしました。",
  "notice.resolved": "競合を解決しました — {op} が完了しました。",
  "notice.opAborted": "操作を中止しました — 以前の状態を復元しました。",
  "notice.remapSkipped":
    "履歴を書き換えました。次のブランチは競合のためリベースされませんでした：{branches}。手動でリベースしてください。",
  "notice.branchCreated": "ブランチ {name} を作成しました。",
  "notice.detachedAt": "{short} をチェックアウトしました（detached HEAD）。",
  "notice.openFailed":
    "{name} を開けませんでした。最近の項目から削除しますか？",
  "notice.remoteCheckedOut":
    "{branch} を作成してチェックアウトし、リモートを追跡します。",
  "notice.detachedCheckedOut":
    "{name} をチェックアウトしました（detached HEAD）。",
  "settings.general": "一般",
  "settings.shortcut": "ショートカット",
  "settings.issuePanel": "課題パネル",
  "settings.account": "アカウント",
  "settings.personalize": "パーソナライズ",
  "settings.themes": "テーマ",
  "settings.plan": "プラン",
  "settings.logAnytime": "Log Anytime",
  "settings.devices": "デバイス",
  "settings.scopeRepo": "このリポジトリに保存",
  "settings.scopeGlobalFallback":
    "リポジトリが開かれていません — アプリの既定値を編集中",
  "themeStore.lede":
    "テーマは一度購入すれば、どのプランでも永久に使用できます。",
  "themeStore.refresh": "購入情報を更新",
  "themeStore.apply": "適用",
  "themeStore.applied": "適用済み",
  "themeStore.buy": "${price} で購入",
  "themeStore.notForSale": "販売準備中",
  "themeStore.notForSale.hint":
    "このテーマはまだ購入できません。しばらくしてからもう一度ご確認ください。",
  "themeStore.downloading": "ダウンロード中…",
  "themeStore.update": "更新",
  "themeStore.updating": "更新中…",
  "themeStore.updateAvailable": "更新あり",
  "themeStore.error.offline":
    "このテーマをダウンロードできませんでした。接続を確認して再試行してください。",
  "themeStore.error.signIn":
    "このテーマをダウンロードするにはサインインしてください。",
  "themeStore.error.notOwned":
    "このテーマは未購入です。購入済みの場合は「購入情報を更新」をクリックしてください。",
  "themeStore.error.notFound": "このテーマは現在提供されていません。",
  "themeStore.error.rejected":
    "このテーマは安全性チェックに合格しなかったため、インストールされませんでした。",
  "checkout.signingIn": "サインインを待っています…",
  "checkout.signInCancelled":
    "サインインはキャンセルされました — 購入は行われていません。",
  "checkout.signInTimedOut":
    "サインインがタイムアウトしました — 購入は行われていません。",
  "checkout.signInFailed":
    "サインインを完了できませんでした — 購入は行われていません。",
  "checkout.signInUnavailable":
    "現在サインインできません。しばらくしてから再試行してください。",
  "checkout.unavailable":
    "現在購入手続きを利用できません。しばらくしてから再試行してください。",
  "checkoutReturn.processing": "購入を完了しています…",
  "checkoutReturn.unlockedTheme": "購入が完了しました。テーマを適用できます。",
  "checkoutReturn.unlocked": "購入が完了しました — アカウントを更新しました。",
  "checkoutReturn.pending":
    "お支払いを確認中です。確認が完了すると購入内容が有効になります。数分後に「もう一度確認」をクリックしてください。",
  "checkoutReturn.signInNeeded":
    "購入のアンロックを完了するにはサインインしてください。",
  "checkoutReturn.checkAgain": "もう一度確認",
  "account.signedOut":
    "サインインしてアカウントを管理し、有料機能を解放してください。",
  "account.signIn": "サインイン",
  "account.signingIn": "サインイン中…",
  "account.cancelSignIn": "キャンセル",
  "account.signingInHint":
    "ブラウザーでサインインを完了してください。完了すると自動的に戻ります。",
  "account.signOut": "サインアウト",
  "account.signOutConfirm.title": "このデバイスからサインアウトしますか？",
  "account.signOutConfirm.body":
    "サインアウトすると、再度サインインするまでこのデバイスでは有料機能と購入したテーマを使用できません。",
  "account.signOutConfirm.bodyOffline":
    "オフラインです。サインアウトすると、このデバイスでは有料機能と購入したテーマを使用できなくなり、オンラインに戻るまで再サインインできません。",
  "account.signOutIncomplete":
    "サインアウトしましたが、このデバイスのライセンスを削除できませんでした。ADGitter を再起動してサインアウトを完了してください。",
  "account.name": "名前",
  "account.email": "メールアドレス",
  "account.username": "ユーザー名",
  "account.manageHint": "ブラウザで開きます。",
  "account.emailCommitDefault":
    "Git の user.email が未設定の場合のみ、コミット作成者のメールアドレスとして使用します。",
  "account.manageAccount": "アカウントを管理",
  "account.password": "パスワードとセキュリティ",
  "account.mfa": "二要素認証",
  "account.comingSoon": "近日公開",
  "account.mfaNotConfigured": "二要素認証はまだ利用できません。",
  "account.organization": "組織",
  "account.payment": "支払い方法",
  "plan.currentBadge": "現在のプラン",
  "plan.upgrade": "アップグレード",
  "plan.refresh": "プランを更新",
  "adGate.title": "無料版は広告で支えられています",
  "adGate.body":
    "無料版ではウィンドウ下部に広告が 1 つ表示されます。広告収入は ADGitter の開発に充てられます。有料プランにすると広告は表示されません。",
  "adGate.data":
    "広告は Carbon Ads が配信し、表示時に Carbon Ads はお客様の IP アドレスとブラウザー情報を受け取ります。",
  "adGate.privacy": "プライバシーポリシー",
  "adGate.accept": "広告に同意して無料で使う",
  "adGate.buy": "有料プランに切り替える",
  "adGate.signIn": "購入済みの方はサインイン",
  "adGate.decline": "広告に同意しない",
  "ad.label": "広告",
  "ad.fallback":
    "この広告枠が ADGitter 無料版を支えています。有料プランに切り替えると表示されなくなります。",
  "ad.remove": "広告を消す",
  "ad.house.support.title": "ADGitter を気に入っていただけましたか？",
  "ad.house.support.body":
    "有料プランに切り替えるとこのバナーは表示されなくなり、今後の改善の支えにもなります。",
  "ad.house.plans": "プランを見る",
  "ad.house.themes.title": "グラフの見た目を変えてみませんか",
  "ad.house.themes.body":
    "グラフテーマは設定で変更できます。組み込みのテーマは無料です。",
  "ad.house.themes.cta": "テーマを選ぶ",
  "crashConsent.label": "エラーレポート",
  "crashConsent.message":
    "問題の修正のため、クラッシュとエラーのレポートを送信しますか？レポートは Sentry 経由で送信され、メールアドレスとファイルパスは削除され、コードは含まれません。「設定 → プライバシー」で変更できます。",
  "crashConsent.allow": "許可する",
  "crashConsent.deny": "送信しない",
  "settings.privacy": "プライバシー",
  "privacy.crashReports": "クラッシュとエラーのレポートを送信（Sentry）",
  "privacy.crashReportsHint":
    "メールアドレスとファイルパスは送信前に削除され、コードや差分は含まれません。",
  "privacy.ads": "無料版の広告（Carbon Ads）",
  "privacy.adsPaid":
    "有料プランでは広告を表示せず、広告用のコードも読み込みません。",
  "privacy.adsWithdrawPay":
    "広告に同意済みです。同意を撤回すると、ADGitter を使い続けるには再度同意するか有料プランを選ぶ必要があります。",
  "privacy.adsWithdrawFree":
    "広告に同意済みです。同意を撤回すると広告は表示されなくなります。",
  "privacy.adsNotGiven": "広告に同意していないため、広告は読み込まれません。",
  "privacy.adsWithdraw": "同意を撤回",
  "trial.offer": "{plan} を {days} 日間無料でお試し",
  "trial.note":
    "カードは不要です。試用期間が終わると Free プランに戻ります。試用はコンピューターとアカウントごとに 1 回です。",
  "trial.start": "無料体験を始める",
  "trial.starting": "開始しています…",
  "trial.active": "{plan} を無料体験中（{date} まで）。",
  "trial.ended": "{plan} の無料体験は {date} に終了しました。",
  "trial.used":
    "このパソコンまたはアカウントは、すでに無料体験を利用済みです。",
  "trial.failed":
    "現在、無料体験を開始できません。しばらくしてからもう一度お試しください。",
  "trial.badge": "無料体験中",
  "trial.buy": "{plan} を購入",
  "trial.activeDays": "{plan} を無料体験中 — 残り {n} 日（{date} まで）。",
  "trial.activeLastDay": "{plan} を無料体験中 — 最終日（{date} まで）。",
  "trial.expiring": "{plan} の無料体験はあと {n} 日で終了します。",
  "trial.expiringLastDay": "{plan} の無料体験は 24 時間以内に終了します。",
  "trial.endedNotice": "{plan} の無料体験が終了し、無料プランに戻りました。",
  "plan.feature": "機能",
  "plan.free": "Free",
  "plan.basic": "Basic",
  "plan.advance": "Advance",
  "plan.enterprise": "Enterprise",
  "plan.team": "Team",
  "plan.interval.label": "請求期間",
  "plan.interval.month": "月払い",
  "plan.interval.year": "年払い — 1か月分お得",
  "plan.feat.noAd": "広告を削除",
  "plan.feat.applyTheme": "カスタムテーマを適用",
  "plan.feat.logBackground":
    "Log Anytime のバックグラウンド実行 + 定期的なスナップショット統合",
  "plan.feat.tickets": "優先サポートチケット",
  "plan.feat.multiWindow": "複数ウィンドウ",
  "plan.feat.seats": "チームシート",
  "plan.feat.devices": "同時利用デバイス数",
  "plan.seatsAddOn": "{seats}（追加購入可）",
  "plan.moreSeats": "21席以上が必要ですか？お電話でお問い合わせください。",
  "deviceSeat.limitTitle": "デバイスの上限に達しました",
  "deviceSeat.limitBody":
    "このアカウントはデバイス数の上限に達しています。「OK」を押すと最も古いデバイスをサインアウトして、代わりにこのデバイスを使います。「キャンセル」を押すと、このデバイスはサインアウトしたままになります。",
  "deviceSeat.signedOut":
    "お使いのアカウントが別のデバイスで使われているため、このデバイスはサインアウトされました。ここで引き続き使うには、もう一度サインインしてください。",
  "devices.usage": "{max} 台中 {used} 台のデバイス",
  "devices.thisDevice": "このデバイス",
  "devices.remove": "削除",
  "devices.lastSeen": "最終利用 {when}",
  "devices.neverSeen": "利用履歴なし",
  "devices.empty":
    "デバイスがまだありません。サインインしてこのデバイスを同期してください。",
  "webhook.provider.slack": "Slack",
  "webhook.provider.jira": "Jira",
  "webhook.provider.github": "GitHub",
  "webhook.provider.gitlab": "GitLab",
  "webhook.scope.send_notification": "通知を送信",
  "webhook.scope.commit": "コミット",
  "webhook.scope.leave_comment": "コメントを残す",
  "webhook.scope.create_branch": "ブランチを作成",
  "webhook.scope.rename_branch": "ブランチ名を変更",
  "webhook.scope.delete_branch": "ブランチを削除",
  "issueProvider.description":
    "このリポジトリに課題トラッカーを接続します。課題パネルでの変更はトラッカーに同期されます。",
  "issueProvider.noRepo":
    "課題トラッカーを接続するには、リポジトリを開いてください。",
  "issueProvider.providerLabel": "プロバイダー",
  "issueProvider.deploymentLabel": "デプロイ形態",
  "issueProvider.deployment.cloud": "クラウド",
  "issueProvider.deployment.selfHosted": "セルフホスト",
  "issueProvider.hostUrlLabel": "ホスト URL",
  "issueProvider.hostUrlPlaceholder": "https://…",
  "issueProvider.usernameLabel": "メールアドレス",
  "issueProvider.usernamePlaceholder": "you@example.com",
  "issueProvider.tokenLabel": "アクセストークン",
  "issueProvider.tokenPlaceholder": "個人アクセストークンを貼り付け",
  "issueProvider.scopeHint.github":
    "「Issues: Read and write」権限を持つファイングレインドトークンを使用してください。",
  "issueProvider.scopeHint.gitlab":
    "「api」スコープを持つトークンを使用してください（読み取り専用の場合は「read_api」）。",
  "issueProvider.scopeHint.jira":
    "トークンのアカウントは対象プロジェクトで「Edit issues」権限が必要です。",
  "issueProvider.scopeHint.asana":
    "個人アクセストークンはあなたの Asana アカウントの権限を引き継ぎます。",
  "issueProvider.openTokenPage": "トークンはどこで取得できますか？",
  "issueProvider.scopeLabel": "スコープ",
  "issueProvider.scopePlaceholder": "リポジトリ / プロジェクトを選択…",
  "issueProvider.loadingContainers": "利用可能なプロジェクトを読み込み中…",
  "issueProvider.connect": "接続",
  "issueProvider.connecting": "接続中…",
  "issueProvider.disconnect": "切断",
  "issueProvider.invalidToken":
    "アクセストークンが無効です。トークンとその権限を確認してください。",
  "issueProvider.errHostRequired":
    "このプロバイダーではホスト URL が必須です。",
  "issueProvider.errEmailRequired": "Jira Cloud ではメールアドレスが必須です。",
  "issueProvider.errVerifyFailed": "アクセストークンを検証できませんでした。",
  "issueProvider.switchHint":
    "接続すると、このリポジトリに現在接続されているトラッカーは置き換えられます。",
  "issueProvider.boundTo": "{provider} に接続済み",
  "issueProvider.state.disconnected": "未接続",
  "issueProvider.state.connected": "接続済み",
  "issueProvider.state.error": "エラー",
  "issueProvider.provider.jira": "Jira",
  "issueProvider.provider.asana": "Asana",
  "issueProvider.provider.gitlab": "GitLab",
  "issueProvider.provider.github": "GitHub",
  "issueProvider.credentialSaved": "アクセストークンを保存しました {masked}",
  "issueProvider.credentialSavedHint":
    "システムのキーチェーンに保存されています。",
  "issueProvider.replaceToken": "変更",
  "issueProvider.cancelReplace": "保存済みのトークンを使う",
  "issueProvider.reconnecting": "保存済みのトークンで再接続しています…",
  "issueProvider.errCredentialRejected":
    "保存済みのトークンが拒否されました。期限切れか取り消された可能性があります。「変更」をクリックして新しいトークンを貼り付けてください。",
  "issueProvider.errReconnectOffline":
    "プロバイダーに接続できませんでした。保存済みのトークンは保持されています。オンラインに戻ってから再試行してください。",
  "issueProvider.errTokenNotSaved":
    "接続しましたが、トークンをシステムのキーチェーンに保存できませんでした。次回は再入力が必要です。",
  "issueProvider.scopeFilterPlaceholder": "入力して絞り込み…",
  "issueProvider.scopeNoMatches": "一致するプロジェクトがありません",
  "issueOAuth.method.label": "接続方法",
  "issueOAuth.method.oauth": "{provider} でサインイン（OAuth）",
  "issueOAuth.method.pat": "アクセストークン（PAT）",
  "issueOAuth.clientId.label": "OAuth アプリの Client ID",
  "issueOAuth.clientId.placeholder": "Client ID（任意）",
  "issueOAuth.clientId.hint":
    "セルフホスト：サーバーに OAuth アプリを登録し、その Client ID を貼り付けると OAuth でサインインできます。空欄の場合はアクセストークンを使います。",
  "issueOAuth.accounts.title": "接続済みのアカウント",
  "issueOAuth.accounts.none":
    "{provider} のアカウントはまだ接続されていません。",
  "issueOAuth.accounts.scopes": "権限：{scopes}",
  "issueOAuth.accounts.sharedWith": "ほかに {count} 件のプロジェクトでも使用中",
  "issueOAuth.accounts.use": "使用する",
  "issueOAuth.accounts.inUse": "使用中",
  "issueOAuth.status.connected": "接続済み",
  "issueOAuth.status.needsReconnect": "再接続が必要",
  "issueOAuth.connect": "{provider} に接続",
  "issueOAuth.connectAnother": "別のアカウントを接続",
  "issueOAuth.reconnect": "再接続",
  "issueOAuth.disconnectAccount": "アカウントを切断",
  "issueOAuth.disconnect.confirm":
    "{account} を切断しますか？ADGitter はこのサインインを忘れます。",
  "issueOAuth.disconnect.affects":
    "このアカウントを使っている次のプロジェクトは、再度サインインが必要になります：",
  "issueOAuth.disconnect.revokeManual":
    "ADGitter は {provider} 側で権限を取り消せませんでした。完全に削除するには、{provider} のアカウント設定で ADGitter を取り消してください。",
  "issueOAuth.flow.deviceTitle": "{provider} でこのコードを入力してください",
  "issueOAuth.flow.deviceHelp":
    "コードをコピーしてからページを開き、貼り付けてください。",
  "issueOAuth.flow.copyOpen": "コピーして開く",
  "issueOAuth.flow.copied": "コードをコピーしました",
  "issueOAuth.flow.browserTitle": "認可を待っています",
  "issueOAuth.flow.browserHelp":
    "ブラウザーで {provider} へのサインインを完了してください。この画面は自動的に更新されます。",
  "issueOAuth.flow.reopen": "ブラウザーをもう一度開く",
  "issueOAuth.flow.waiting": "認可を待っています…",
  "issueOAuth.flow.expired":
    "コードの有効期限が切れました。もう一度やり直してください。",
  "issueOAuth.boundVia": "サインイン中のアカウント",
  "issueOAuth.issue.reconnect":
    "{provider} との接続が無効になりました。再接続してください。",
  "issueOAuth.issue.permission":
    "{provider} がアクセスを拒否しました。組織の管理者が ADGitter をまだ承認していないか、このアカウントからは選択したリポジトリ／プロジェクトが見えない可能性があります。どちらも確認するか、アクセストークンを使ってください。",
  "issueOAuth.issue.generic":
    "{provider} でサインインできませんでした。もう一度お試しください。",
  "issueOAuth.usePatInstead": "アクセストークンを使う",
  "issueOAuth.siteInaccessible":
    "このアカウントは {site} にアクセスできません。アクセスできるアカウントを接続するか、サイトの URL を確認してください。",
  "issueOAuth.privacy":
    "Jira と Asana のサインインでは、トークンの交換のためだけに ADGitter のサーバーを一度経由します。サーバーはトークンを保存しません。",
  "error.OAUTH_NOT_CONFIGURED":
    "このビルドでは OAuth でのサインインは利用できません。アクセストークンを使ってください。",
  "issue.empty.needsReconnect":
    "このリポジトリの課題トラッカーへのサインインが無効になりました。[[設定 → 課題パネル]] で再接続してください。",
  "issue.empty.siteInaccessible":
    "接続中のアカウントは、このリポジトリの Jira サイトにアクセスできません。[[設定 → 課題パネル]] で別のアカウントを接続してください。",
  "issue.empty.permissionDenied":
    "課題トラッカーがアクセスを拒否しました。組織の管理者が ADGitter をまだ承認していないか、このアカウントからはこのリポジトリの課題が見えない可能性があります（課題機能が有効か確認してください）。[[設定 → 課題パネル]] でアクセストークンを使うこともできます。",
  "firstUse.issue.oauth.intro":
    "{provider} でサインインするだけで、トークンを作る必要はありません。設定 → 課題パネル を開いて OAuth を選んでください。下のトークン手順は、OAuth がブロックされる場合とセルフホスト向けです。",
  "error.REPO_NOT_FOUND": "リポジトリが見つかりません",
  "error.INVALID_PATH": "無効なパスです",
  "error.GIT_ERROR": "Git エラー",
  "error.IO_ERROR": "ファイルシステムエラー",
  "error.INTERNAL_ERROR": "問題が発生しました",
  "error.FEATURE_LOCKED": "この機能には有料プランが必要です",
  "error.LICENSE_DEVICE_MISMATCH":
    "このライセンスは別のデバイスに登録されています。このデバイスで使うには、もう一度サインインしてください",
  "error.LICENSE_EXPIRED":
    "ライセンスの有効期限が切れています。更新すると有料機能を引き続き利用できます",
  "error.NOT_SIGNED_IN": "続行するにはサインインしてください",
  "error.NO_SUBSCRIPTION": "サブスクリプションが見つかりません",
  "error.CONFLICT": "競合",
  "error.OPERATION_IN_PROGRESS":
    "進行中の {op} を先に完了または中止してください",
  "error.UNTRACKED_WOULD_BE_OVERWRITTEN":
    "追跡されていないファイルが上書きされます：{paths}。移動・削除またはコミットしてから再試行してください。",
  "error.REMOTE_UPSTREAM_MISMATCH":
    "そのローカルブランチは別のリモートブランチを追跡しています",
  "error.MERGE_COMMIT_IN_RANGE": "マージコミットをまたぐ書き換えはできません",
  "error.INVALID_OPERATION": "この操作は実行できません",
  "error.PUSH_REJECTED":
    "リモートがプッシュを拒否しました — 先にリモートの新しいコミットをプルしてから、もう一度プッシュしてください",
  "error.AUTH_REQUIRED":
    "このリモートには認証が必要です。「設定 → 一般 → アクセストークン」（またはクローンダイアログ）でアクセストークンを入力するか、SSH キーを設定してください。",
  "error.AUTH_FAILED":
    "リモートが認証情報を拒否しました。アクセストークンが正しく、有効期限内で、必要なスコープを持っているか、または SSH キーがホストに登録されているか確認してください。",
  "error.PERMISSION_DENIED":
    "このリモートへの権限がありません — アクセストークンがこのリポジトリに書き込めるか確認してください",
  "error.REMOTE_NOT_FOUND":
    "リモートリポジトリが見つかりません — リモート URL を確認してください（トークンから見えないプライベートリポジトリも同じように表示されます）",
  "error.NETWORK_ERROR":
    "リモートに接続できません — インターネット接続、プロキシ、VPN を確認してから再試行してください",
  "error.LOCKED":
    "別の Git プロセスがこのリポジトリを使用中です — 終了を待つか（残った .lock ファイルを削除して）から再試行してください",
  "error.UNCOMMITTED_CHANGES":
    "コミットされていない変更があり、この操作で上書きされてしまいます。コミットまたはスタッシュしてから再試行してください。",
  "error.ALREADY_EXISTS": "その名前はすでに存在します",
  "error.INVALID_NAME": "無効な名前です",
  "error.FILE_ACCESS_DENIED":
    "ローカルファイルへのアクセスが拒否されました — フォルダーの権限を確認してください",
  "error.FILE_NOT_FOUND": "ファイルまたはフォルダーが見つかりません",
  "error.DISK_FULL":
    "ディスクがいっぱいです。空き容量を確保してから再試行してください。",
  "error.TRACKER_AUTH":
    "課題トラッカーがアクセストークンを拒否しました。「設定 → 課題パネル」で確認してください。",
  "error.TRACKER_RATE_LIMIT":
    "課題トラッカーが現在リクエストを制限しています。しばらくしてから再試行してください。",
  "error.conflict":
    "{short} が対象と競合しています — 手動で解決するか操作を元に戻してください。",
  "toolbar.issues": "課題",
  "issue.search": "課題を検索…",
  "issue.backToList": "課題一覧に戻る",
  "issue.overflow": "その他の操作",
  "issue.refresh": "プロバイダーから更新",
  "issue.lockedUpsell": "課題管理には Advance プランが必要です。",
  "issue.boundBranch": "紐付けブランチ",
  "issue.linkedBranches": "リンクされたブランチ",
  "issue.empty.title": "課題",
  "issue.empty.pick": "開く課題を選択してください。",
  "issue.empty.none": "このプロジェクトにはまだ課題がありません。",
  "issue.empty.projectsFailed": "プロジェクトを読み込めませんでした。",
  "issue.empty.retryProjects": "再試行",
  "issue.empty.pickProject": "プロジェクトを選択して課題を表示してください。",
  "issue.empty.noMatch": "検索条件に一致する課題がありません。",
  "issue.empty.unbound":
    "このリポジトリには課題トラッカーが接続されていません。[[設定 → 課題パネル]] で接続してください。",
  "issue.empty.credentialMissing":
    "このリポジトリの課題トラッカーのアクセストークンが見つかりません。[[設定 → 課題パネル]] で再入力してください。",
  "issue.empty.loadFailed":
    "課題を読み込めませんでした。接続を確認するか、[[設定 → 課題パネル]] でトークンを確認してください。",
  "issue.hoursUnit": "時間",
  "issue.status.created": "作成済み",
  "issue.status.in_progress": "進行中",
  "issue.status.done": "完了",
  "issue.status.rejected": "却下",
  "issue.field.project": "プロジェクト",
  "issue.field.status": "ステータス",
  "issue.field.labels": "ラベル",
  "issue.field.assignee": "担当者",
  "issue.field.due": "期限",
  "issue.field.milestone": "マイルストーン",
  "issue.field.spend": "消費コスト",
  "issue.field.cost": "見積もりコスト",
  "issue.dueStart": "開始",
  "issue.dueEnd": "終了",
  "issue.dueInvalid": "開始日は終了日以前である必要があります。",
  "issue.noAssignee": "未割り当て",
  "issue.noMilestone": "マイルストーンなし",
  "issue.noProject": "プロジェクトなし",
  "issue.addLabel": "ラベルを追加",
  "issue.spendLockedHint": "進行中は編集可能",
  "issue.field.unsupportedHint": "このトラッカーでは非対応：{reason}",
  "issue.field.caveatHint": "ご注意：{reason}",
  "issue.field.caveatDestructive": "警告 — データが削除されます：{reason}",
  "issue.error.saveFailed": "この変更を保存できず、元に戻しました：{reason}",
  "issue.error.refreshFailed": "このイシューを更新できませんでした：{reason}",
  "issue.error.actionFailed": "操作が完了しませんでした：{reason}",
  "issue.action.new": "新規…",
  "issue.action.reject": "却下",
  "issue.action.start": "開始",
  "issue.action.startNewBranch": "新しいブランチで開始",
  "issue.action.startJustGo": "ブランチを作らずに開始",
  "issue.action.withdraw": "取り下げ",
  "issue.action.done": "完了",
  "issue.action.doneUpdateSpent": "作業時間を記録してクローズ",
  "issue.action.doneJustClose": "時間を記録せずにクローズ",
  "issue.action.reopen": "再オープン",
  "issue.rejectedReason": "却下理由：{reason}",
  "issue.comments.title": "コメント",
  "issue.comments.empty": "まだコメントはありません。",
  "issue.comments.placeholder": "コメントを入力…",
  "issue.comments.mentionUsers": "メンバー",
  "issue.comments.mentionIssues": "課題",
  "issue.comments.mentionNone": "一致する項目はありません",
  "issue.comments.send": "送信",
  "issue.composer.title": "新しいブランチで開始",
  "issue.composer.type": "種別",
  "issue.composer.desc": "簡単な説明",
  "issue.composer.preview": "ブランチ名",
  "issue.composer.confirm": "作成してチェックアウト",
  "issue.composer.invalid":
    "有効なブランチ名を生成するには説明を入力してください。",
  "issue.reject.title": "課題を却下",
  "issue.reject.prompt": "理由を入力してください。課題に保存されます。",
  "issue.reject.placeholder": "理由…",
  "issue.reject.confirm": "却下",
  "issue.reject.required": "理由の入力が必要です。",
  "issue.new.title": "新しい課題",
  "issue.new.titleField": "タイトル",
  "issue.new.project": "プロジェクト",
  "issue.new.labels": "ラベル（カンマ区切り）",
  "issue.new.projectFixed":
    "プロバイダー側で決まります。課題はこのリポジトリに属します。",
  "issue.new.labelsPick": "クイック選択",
  "issue.new.labelsNone": "このリポジトリにはまだラベルがありません。",
  "issue.new.description": "説明",
  "issue.new.descriptionHint": "Markdown 対応 — @ でメンバー、# で課題にリンク",
  "issue.new.confirm": "作成",
  "integration.createMr": "マージリクエストを作成",
  "integration.createIssue": "課題を作成",
  "integration.noToken":
    "マージリクエストや課題を作成するには、「設定 → 一般」で HTTPS のリモート URL とアクセストークンを設定してください。",
  "integration.composeMr": "新しいマージリクエスト",
  "integration.composeIssue": "新しい課題",
  "integration.titleField": "タイトル",
  "integration.target": "プロバイダー",
  "integration.targetBranch": "対象ブランチ",
  "integration.creating": "作成中…",
  "integration.created": "作成しました：",
  "integration.authError":
    "認証に失敗しました。「設定 → 一般」のアクセストークンを確認してください。",
  "integration.failed": "リクエストに失敗しました。もう一度お試しください。",
  "branchEdit.title": "ブランチを編集",
  "search.scopeLabel": "検索範囲",
  "graph.commitLabel": "コミット {sha} を選択またはドラッグ",
  "graph.commitHint":
    "クリックで選択・ブランチ/コミットへドラッグしてチェリーピックまたは並べ替え",
  "graph.mergeHint": "別のブランチの先頭にドラッグしてマージ",
  "graph.crownHint":
    "クリックで HEAD を選択・コミットへドラッグしてリセット（Shift = ハードリセット、{mod} = ソフトリセット）",
  "graph.crownLabel": "HEAD を選択または移動",
  "graph.newCommit": "新しいコミット",
  "menu.dismiss": "メニューを閉じる",
  "colorPicker.sv": "彩度と明度",
  "colorPicker.hue": "色相",
  "colorPicker.hex": "Hex",
  "clone.title": "リポジトリをクローン",
  "diff.close": "差分を閉じる",
  "diff.title": "ファイル差分",
  "branchesPanel.filter": "フィルター",
  "branchesPanel.localHint":
    "クリックで選択、ダブルクリックで {name} をチェックアウト",
  "branchesPanel.cannotDeleteCurrent": "現在のブランチは削除できません",
  "branchesPanel.delete": "削除",
  "branchesPanel.remoteHint":
    "ダブルクリックまたは右クリックで {name} をチェックアウト",
  "branchesPanel.remoteTag": "リモート",
  "branchesPanel.deleteTag": "タグを削除",
  "branchesPanel.newTagPlaceholder": "新しいタグ（HEAD 位置）",
  "branchesPanel.branchesHeading": "ブランチ",
  "branchesPanel.tagsHeading": "タグ",
  "themeStore.previewSubject": "コミット件名",
  "tutorial.hint.info": "「次へ」を押して続けます。",
  "tutorial.hint.busy": "準備しています…",
  "tutorial.welcome.title": "ADGitter へようこそ",
  "tutorial.welcome.body":
    "コミットグラフ上のドラッグで、マージ、リベース、チェリーピック、リセットができます。このツアーでは練習用リポジトリを使うため、あなたのプロジェクトには影響しません。",
  "tutorial.choose.title": "ツアーに参加しますか？",
  "tutorial.choose.body":
    "練習用リポジトリで各ジェスチャーを学ぶ（約 10 分）か、スキップしてすぐに ADGitter を使い始めます。アカウントメニューからいつでもやり直せます。",
  "tutorial.createDemo.title": "練習用リポジトリを作成する",
  "tutorial.createDemo.body":
    "ADGitter はアプリのデータフォルダーに小さなデモリポジトリを作成します。あなたのリポジトリやアカウントには影響しません。「デモを作成」をクリックして始めましょう。",
  "tutorial.createDemo.hint": "「デモを作成」を押して続けます。",
  "tutorial.createDemo.primary": "デモを作成",
  "tutorial.tourGraph.title": "グラフの読み方",
  "tutorial.tourGraph.body":
    "各行が 1 つのコミットで、最新のものが一番上です。色付きのレーンはブランチの分岐と合流を表します。このリポジトリには、マージ済みのサイドブランチとタグ付きのリリースがすでにあります。",
  "tutorial.tourCommit.title": "コミット",
  "tutorial.tourCommit.body":
    "各円が 1 つのコミットです。2 本のレーンが合流するコミットはマージで、たとえば「Merge branch 'docs/intro'」がそうです。コミットをクリックすると選択され、詳細が表示されます。",
  "tutorial.tourBranch.title": "ブランチチップ",
  "tutorial.tourBranch.body":
    "コミットの横にある色付きのチップがブランチです。クリックで選択、ダブルクリックでチェックアウト、現在のブランチにドラッグするとマージします。小さな v0.0.1 はタグです。",
  "tutorial.tourHead.title": "HEAD の王冠",
  "tutorial.tourHead.body":
    "王冠は HEAD（現在のコミット）を示します。古いコミットにドラッグすると、ブランチをそのコミットにリセットします。",
  "tutorial.tourHandle.title": "マージハンドル",
  "tutorial.tourHandle.body":
    "ブランチの先端にマウスを重ねると、上に小さな丸いハンドルが現れます。そのハンドルを別のブランチの先端にドラッグすると、2 つをマージできます。",
  "tutorial.firstCommit.title": "最初のコミットを作る",
  "tutorial.firstCommit.body":
    "ADGitter がデモにいくつか新しいファイルを追加しました。「変更されたファイル」パネルを開き、各ファイルにマウスを重ねて「+」ボタンを押してステージし、メッセージを入力してコミットしてください。",
  "tutorial.firstCommit.hint":
    "ファイルにマウスを重ねて「+」ボタンを押してステージし、コミットします。",
  "tutorial.seedHistory.title": "にぎやかな履歴",
  "tutorial.seedHistory.body":
    "練習用に、ADGitter がコミット、3 つのブランチ、2 つのタグを追加しました。グラフを確認してから「次へ」をクリックしてください。",
  "tutorial.selectCommit.title": "コミットを選択する",
  "tutorial.selectCommit.body":
    "コミットをクリックすると選択され、詳細が開きます。ほとんどのジェスチャーは選択から始まります。",
  "tutorial.selectCommit.hint": "グラフ上のコミットを 1 つクリックします。",
  "tutorial.selectMany.title": "複数のコミットを選択する",
  "tutorial.selectMany.body":
    "空いている場所からドラッグして 2 つ以上のコミットを囲むか、{mod} を押しながらコミットをクリックします。選択したコミットはまとめて移動・コピーできます。",
  "tutorial.selectMany.hint": "2 つ以上のコミットを範囲選択します。",
  "tutorial.mergeDrag.title": "ドラッグでマージする",
  "tutorial.mergeDrag.body":
    "feature/login の先端にカーソルを合わせて丸いハンドルを表示し、main にドラッグして確認します。",
  "tutorial.mergeDrag.hint":
    "feature/login の丸いハンドルを main にドラッグします。",
  "tutorial.branchSelect.title": "ブランチを選択する",
  "tutorial.branchSelect.body":
    "feature/theme のチップをクリックしてブランチ全体を選択します。次のステップでリベースします。",
  "tutorial.branchSelect.hint": "feature/theme のチップをクリックします。",
  "tutorial.rebase.title": "ブランチをリベースする",
  "tutorial.rebase.body":
    "feature/theme を main にドラッグしてコミットを main の上に再適用し、確認します。",
  "tutorial.rebase.hint": "feature/theme を main のチップにドラッグします。",
  "tutorial.cherryPick.title": "コミットをチェリーピックする",
  "tutorial.cherryPick.body":
    "experiment ブランチの「Try faster render」コミットをクリックし、Alt（Mac では ⌥）を押しながら main のチップにドラッグします。そのコミットだけのコピーが main に追加されます。",
  "tutorial.cherryPick.hint":
    "Alt を押しながら「Try faster render」を main のチップにドラッグします。",
  "tutorial.undo.title": "直前の操作を元に戻す",
  "tutorial.undo.body":
    "ツールバーの「元に戻す」をクリックして、直前の操作（チェリーピック）を取り消します。やり直しはできません。",
  "tutorial.undo.hint": "ツールバーの「元に戻す」ボタンを押します。",
  "tutorial.reset.title": "HEAD の王冠でリセットする",
  "tutorial.reset.body":
    "HEAD の王冠を main の古いコミットにドラッグして確認します。そのままドラッグすると mixed リセット、Shift で hard（変更を破棄）、{mod} で soft になります。",
  "tutorial.reset.hint": "王冠を main 上の古いコミットにドラッグします。",
  "tutorial.undoReset.title": "リセットを元に戻す",
  "tutorial.undoReset.body":
    "「元に戻す」をクリックして main を元の位置に戻します。",
  "tutorial.undoReset.hint": "ツールバーの「元に戻す」ボタンを押します。",
  "tutorial.checkout.title": "ブランチをチェックアウトする",
  "tutorial.checkout.body":
    "feature/theme のチップをダブルクリックして切り替えます。王冠がそのブランチに移動します。",
  "tutorial.checkout.hint": "feature/theme のチップをダブルクリックします。",
  "tutorial.openDetail.title": "コミットの詳細を開く",
  "tutorial.openDetail.body":
    "「Add config」コミットをクリックします。詳細に変更ファイルが表示され、本来コミットすべきでない secrets.env も含まれています。",
  "tutorial.openDetail.hint": "「Add config」コミットをクリックします。",
  "tutorial.purge.title": "履歴からファイルを削除する",
  "tutorial.purge.body":
    "詳細パネルで secrets.env にマウスを重ね、ゴミ箱ボタン(「履歴からファイルを削除」)を押して確認します。このコミットと以降のコミットはすべて書き換えられます。",
  "tutorial.purge.hint": "secrets.env にマウスを重ね、ゴミ箱ボタンを押します。",
  "tutorial.addFile.title": "過去のコミットにファイルを追加する",
  "tutorial.addFile.body":
    "作業フォルダーに安全なテンプレート secrets.example.env を用意しました。詳細パネルで「ファイルを追加」を押し、一覧から secrets.example.env を選んで確認します。「Add config」コミットに追加されます。",
  "tutorial.addFile.hint":
    "「ファイルを追加」を押し、一覧から secrets.example.env を選びます。",
  "tutorial.reword.title": "コミットメッセージを修正する",
  "tutorial.reword.body":
    "「Add drak theme」コミットにはタイプミスがあります。選択して、詳細パネルで「コミットメッセージを編集」を選び、「Add dark theme」に変更します。",
  "tutorial.reword.hint": "「Add drak theme」のメッセージを編集します。",
  "tutorial.pushRejected.title": "作業をプッシュする",
  "tutorial.pushRejected.body":
    "「プッシュ」をクリックします。リモートにある履歴を書き換えたため、拒否されます。",
  "tutorial.pushRejected.hint": "ツールバーの「プッシュ」を押します。",
  "tutorial.forcePush.title": "強制プッシュ",
  "tutorial.forcePush.body":
    "強制プッシュはリモートブランチを自分のブランチで置き換えます。プッシュオプションのメニューを開き、「強制プッシュ」を選んで確認します。共有ブランチでは注意して使ってください。",
  "tutorial.forcePush.hint":
    "プッシュオプションを開き、「強制プッシュ」を選びます。",
  "tutorial.logIntro.title": "Log Anytime",
  "tutorial.logIntro.body":
    "ADGitter の起動中、Log Anytime は作業フォルダーのスナップショットを専用ブランチに保存し、未コミットの作業が失われないようにします。",
  "tutorial.logOn.title": "Log Anytime をオンにする",
  "tutorial.logOn.body":
    "ツールバーの Log Anytime ボタンを押します。赤い点が点滅していれば記録中です。",
  "tutorial.logOn.hint": "Log Anytime ボタンを押します。",
  "tutorial.logSim.title": "スナップショットが現れます",
  "tutorial.logSim.body":
    "ADGitter がサンプルのスナップショットをいくつか追加しました。グラフの adgitter-log ブランチに表示されます。",
  "tutorial.logOff.title": "もう一度オフにする",
  "tutorial.logOff.body":
    "Log Anytime ボタンをもう一度押すと、記録が止まります。赤い点が消えます。",
  "tutorial.logOff.hint": "もう一度 Log Anytime ボタンを押します。",
  "tutorial.theme.title": "テーマを選ぶ",
  "tutorial.theme.body":
    "設定（歯車アイコン）→「パーソナライズ」を開き、グラフテーマを適用して「OK」をクリックします。",
  "tutorial.theme.hint": "設定を開き、別のテーマを適用して「OK」を押します。",
  "tutorial.issueBranch.title": "課題からブランチを作る",
  "tutorial.issueBranch.body":
    "「課題」パネルを開き、課題からブランチを作成します。ブランチ名の設定と紐付けは ADGitter が行います。サンプルの課題はどこにも送信されません。",
  "tutorial.issueBranch.hint": "「課題」を開き、課題のブランチを作成します。",
  "tutorial.issueStatus.title": "課題を最新の状態に保つ",
  "tutorial.issueStatus.body":
    "作業中に、ADGitter を離れることなく課題のステータスを変更できます。たとえば「進行中」にします。",
  "tutorial.issueStatus.hint": "パネルで課題のステータスを変更します。",
  "tutorial.finish.title": "準備完了です",
  "tutorial.finish.body":
    "デモリポジトリを削除します。続いて、リポジトリを開く方法、リモートの接続、アクセストークンの作成を短いガイドで説明します。",
  "tutorial.finish.primary": "ADGitter を使い始める",
};

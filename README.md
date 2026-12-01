# たてぱっく
横長のスクショや写真を複数選び、トリミングせずに縦1枚のPNGにする静的Webアプリ。画像はブラウザ内だけで処理し、画像転送・解析・ログインはありません。

最大12枚、1枚30MB。JPEG/PNGなどブラウザが読める画像に対応。自動比率のほか4:5、3:4、1:1。投稿先のプレビューが独自に切り抜く場合は、比率を変えてお試しください。元画像は変更しません。

テスト: `node --test layout.test.mjs`
GitHub Pages: Settings → Pages → Deploy from a branch → main / (root)。依存なし。

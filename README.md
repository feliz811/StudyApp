# 簿記学習アプリ v0.1.2

税理士試験(簿記論)の学習用 Web アプリ。Safari の「ホーム画面に追加」で使う PWA です。
HTML / CSS / JavaScript のみ(ビルド不要)。データは端末内の IndexedDB に保存します。

## 機能(v0.1)
- ホーム: 試験日カウントダウン、今日の学習時間、直近7日のグラフ、解答状況
- ストップウォッチ(25分バー・10分休憩)、ホームのBGM、設定、バックアップ・復元
- 問題一覧と管理(教材 > 単元 > 小問題)、問題の追加・編集・複製・移動・削除
- 問題の作成(文章・試算表・T字表・表の資料、解答形式: 選択・仕訳・数値・T字表・試算表)
- 出題(上に問題、下に解答。境界ドラッグ、経過/目安時間、電卓と履歴、勘定科目の選択)
- 答え合わせ(誤答と正答の見比べ、行の対応づけ)

## ファイル構成(すべて同じ階層に置きます。フォルダはありません)
```
index.html            画面の入れ物(スタイルと本体を読み込む)
style.css             スタイル
app.js                アプリ本体(IndexedDB への保存・画面・出題・採点)
sw.js                 オフライン対応(Service Worker)
manifest.webmanifest  ホーム画面に追加するための設定
icon-192.png / icon-512.png / apple-touch-icon.png   アイコン
smoke.js              動作確認スクリプト(Playwright)
spec.md               仕様と決定事項
CLAUDE.md             Claude Code 向けの作業メモ
```
動かすのに必要なのは、先頭から8個(index.html 〜 apple-touch-icon.png)です。残りは資料なので、置かなくても動きます。

## GitHub Pages で公開する手順
1. GitHub で新しいリポジトリを作る(例: `bookkeeping-app`)。公開設定は Public でも Private でも可(Private は有料プランが必要な場合があります)。
2. 展開したファイルをすべて選び、リポジトリの直下にアップロードする(ブラウザの「Add file > Upload files」で可。フォルダがないので、まとめて選べます)。
3. リポジトリの Settings > Pages で、Source を「Deploy from a branch」、Branch を `main` / `(root)` にして Save。
4. 数分後に `https://<ユーザー名>.github.io/bookkeeping-app/` で開けるようになる。
5. iPhone の Safari でそのURLを開き、共有ボタン > 「ホーム画面に追加」。

## 更新するとき
ファイルを書き換えたら、`sw.js` の `VERSION` と `app.js` の `VER` を上げてください。上げないと、端末に残った古いキャッシュが使われ続けることがあります。

## 試作版のデータを移す
試作版の「設定 > バックアップ・復元」で表示された文字列をコピーし、新しいアプリの同じ画面に貼り付けて復元します。
(試作版と本アプリは保存場所が別なので、自動では引き継がれません)

## 動作確認
```
npm i -D playwright   # 初回のみ
node smoke.js
```

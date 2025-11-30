# モバイルシェル (mobile-browser-shell)
ブラウザでモバイルアプリ風UIを提供するデモ。カメラで物体検出（coco-ssd）し、日本語ラベルと枠を重ねて表示します。簡単なタブナビ、タスク/ニュースのダミー表示、PWA対応、クイックトンネル用スクリプトを同梱。

## 主要機能
- タブ構成: ホーム / タスク / カメラ / 設定
- カメラ検出: SSD (coco-ssd) で枠と日本語ラベル表示、閾値・FPSスライダー、低負荷モードで自動FPS制限、スナップショット共有/保存
- PWA: `manifest.webmanifest` + `sw.js` でキャッシュ（HTTPS上で動作）
- ランディング: `outer.html` からホーム/カメラへ1タップ遷移
- トンネル/QR: Cloudflare quick tunnel 起動・停止・QR表示スクリプト

## ファイル構成
- `index.html` / `style.css` / `app.js`: 本体UI・スタイル・ロジック
- `outer.html`: 外側ランディングページ（カメラ直行リンクあり）
- `server.js`: 依存なし静的サーバー（ポート8080、デフォルトでouter.html）
- `sw.js`, `manifest.webmanifest`: PWA用キャッシュとメタデータ
- `start-tunnel.sh`, `stop-tunnel.sh`: server.js + cloudflared の起動/停止
- `qr-tunnel.sh`: Cloudflareログや手入力URLをQR表示

## 起動方法
```bash
cd /Users/yamaikatsuyuki/mobile-browser-shell
node server.js          # http://127.0.0.1:8080/outer.html
# 停止はプロセスをkill
```

### トンネルとQR
```bash
./start-tunnel.sh       # server.js + cloudflared を起動（PORTでポート変更可）
# ログ: /tmp/mobile-shell-server.log, /tmp/cloudflared-8080.{log,out}
./qr-tunnel.sh          # trycloudflareのURLをログから拾ってQR表示
./stop-tunnel.sh        # プロセス停止
```
- Quick Tunnelは一時URL（SLAなし）。長期利用はCloudflareアカウント＋Named Tunnel推奨。

### カメラ検出の使い方
1. ブラウザで `outer.html` → カメラタブ（`index.html#camera`）を開く
2. 「カメラON」→「検出開始」で枠と日本語ラベルを表示
3. スライダーでスコア閾値・検出FPSを調整（低負荷モードONで自動的に最大3fpsに制限）
4. 「スナップショット」で枠付き画像を共有（対応端末）またはPNG保存

### PWA
- HTTPS上で Service Worker が有効化され、`outer.html` など主要ファイルをキャッシュ
- Quick Tunnel経由でも確認可能（trycloudflareはHTTPS）

## クリーンアップについて
- プロジェクト直下に不要な生成物はありません。
- ログは `/tmp/mobile-shell-server.log`, `/tmp/cloudflared-8080.{log,out}` に出るため、不要になれば手動削除してください。

## 注意
- このフォルダはまだGitリポジトリではありません（`git status`不可）。リポジトリ化・pushが必要なら `git init` してリモートを設定してください。

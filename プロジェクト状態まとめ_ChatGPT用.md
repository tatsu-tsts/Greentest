# Green&Green サイト制作 — 現状まとめ（AIへの引き継ぎ資料）

> この資料は、制作中のWebサイトの状態をAI（ChatGPT等）に把握してもらうための引き継ぎメモです。
> 「次に何をすべきか相談したい」「コードを手伝ってほしい」といった依頼の前提情報として使ってください。

---

## 1. プロジェクト概要

- **事業名**：Green&Green（サラダボウル専門店、実在店舗のサイトを自分用に再構築したもの）
- **目的**：元の公式サイト（Wixで作成）を、フロントエンド＋管理画面（CMS）として自前で再現・拡張する
- **店舗**：3店舗（アクアシティお台場店 / 上野マルイ店 / カメイドクロック店）
- **現在の実装方式**：フレームワークなしの純粋な **HTML / CSS / JavaScript**。ビルド工程なし。
- **データ保存**：ブラウザの **localStorage**（キー名 `gg_data_v1`）。※サーバー・データベースは未使用
- **動作方法**：ローカルで `python3 -m http.server 8000` を起動し、`http://localhost:8000/` で閲覧
- **管理画面ログイン**：ID `admin` / PW `green2023`（デモ用の固定値、フロント側JSに直書き）

---

## 2. ファイル構成

```
G&G_HP/
├─ index.html          フロント：トップ（フルスクリーン動画背景ヒーロー）
├─ menu.html           フロント：メニュー（サラダ/丼/ドリンク）
├─ shop.html           フロント：店舗一覧（カード→詳細へ）
├─ shop-detail.html    フロント：店舗詳細（?id= で店舗ごと表示）
├─ delivery.html       フロント：デリバリー（店舗×サービスのリンクカード）
├─ contact.html        フロント：お問い合わせフォーム＋店舗情報
├─ recruit.html        フロント：採用応募フォーム＋募集要項
├─ news.html           フロント：お知らせ一覧
├─ news-detail.html    フロント：お知らせ個別記事（?id= で記事ごと表示）
├─ information.html    フロント：アレルギー/栄養成分（PDFリンク・ダミー）
├─ css/style.css       フロント共通スタイル
├─ js/
│   ├─ store.js         ★データ層（localStorageのCRUD＋初期データ）GGStore
│   └─ site.js          ★フロント共通JS（ヘッダー/フッター描画・各ページ描画・フォーム送信）GGSite
├─ assets/             背景動画 hero.mp4 を置く場所（未配置。説明txtあり）
└─ admin/             ★管理画面（CMS）
    ├─ login.html       ログイン
    ├─ index.html       ダッシュボード
    ├─ menu.html        メニュー登録（サラダ/丼/ドリンクのCRUD）
    ├─ seasonal.html    季節限定メニュー（公開/非公開切替・期間）
    ├─ shops.html       店舗情報（複数画像対応・ファイルアップロード）
    ├─ inquiries.html   問い合わせ管理（対応済/未対応・種別フィルタ）
    ├─ news.html        お知らせ管理（投稿・公開/下書き・画像対応）
    ├─ css/admin.css
    └─ js/admin.js       ★管理画面共通JS（認証・サイドバー・トースト・モーダル）GGAdmin
```

★印は中核ファイル。

---

## 3. データ構造（localStorage: `gg_data_v1`）

すべて `js/store.js` の `GGStore` 経由で読み書き。コレクションは以下：

- **salads / donburi / drinks**：メニュー。`{id, name, price, desc, ingredients, img, cat}`
- **seasonal**：季節限定。`{id, season, name, desc, start, end, active, img}`（active=公開フラグ）
- **shops**：店舗。`{id, name, address, tel, hours, images[], img}`
  - `images` は画像配列（URL または アップロード画像のデータURL）。`img` は後方互換用で先頭画像。
  - 将来拡張用に `access / mapUrl / deliveryInfo / notice` を入れると店舗詳細に自動表示される設計
- **news**：お知らせ。`{id, date, category, title, body, img, published}`
- **inquiries**：問い合わせ。`{id, date, type, company, lastName, firstName, email, tel, address, birth, message, status}`
  - `type` は「お問い合わせ」または「採用応募」、`status` は「未対応」/「対応済」

`GGStore` の主なメソッド：`list(coll)` `get(coll,id)` `add(coll,item)` `update(coll,id,patch)` `remove(coll,id)` `reset()`。

---

## 4. 実装済みの機能

### フロントエンド
- 全ページ共通のヘッダー/フッターを `site.js` が動的生成（ナビ：HOME / MENU / SHOP / DELIVERY / CONTACT / RECRUIT / What's NEW ＋ スタッフ募集ボタン）
- トップのファーストビューは**フルスクリーン動画背景ヒーロー**（自動再生・ループ・ミュート、ダークオーバーレイ、ブランド名/キャッチ/CTA）。動画未配置時はサラダ写真がゆっくりズーム表示
- メニュー/お知らせ/店舗は管理画面のデータと連動して表示
- お知らせは一覧＋個別記事ページ（`news-detail.html?id=`）
- 店舗は一覧（`shop.html`）＋詳細（`shop-detail.html?id=`）。詳細はギャラリー・住所・電話・営業時間＋将来拡張枠
- 店舗カードはサムネイルギャラリー（複数画像をクリックで切替）
- デリバリーページ：3店舗 × {MENU, Uber Eats, 出前館, Rocket Now} のカード。リンクは仮（href="#"）、ロゴはテキストバッジ（後で画像差し替え可）。URL/ロゴは `delivery.html` 内の設定オブジェクトで管理
- お問い合わせ/採用フォーム送信 → `inquiries` に保存
- レスポンシブ対応（PC/タブレット/スマホ）

### 管理画面（CMS）
- ログイン認証（固定アカウント、localStorageでセッション保持）
- ダッシュボード（件数サマリ・最近の問い合わせ）
- メニュー登録（CRUD、画像URL＋プレビュー）
- 季節限定メニュー（CRUD、公開/非公開ワンクリック切替、販売期間）
- 店舗情報（CRUD、**複数画像**、ファイルアップロード対応、◀▶並べ替え・×削除、先頭がメイン）
- 問い合わせ管理（一覧・詳細・対応済/未対応・削除・種別フィルタ）
- お知らせ管理（投稿・編集・公開/下書き・画像対応）
- 画像アップロード時は**自動で縮小・圧縮**（最大1280px / JPEG品質82%）してからデータURL化

---

## 5. 既知の制約・課題（重要）

1. **画像の保存容量が小さい**：アップロード画像をBase64でlocalStorage（サイト合計約5MB上限）に保存しているため、**写真数枚で上限に達する**。圧縮で緩和済みだが根本解決ではない。
2. **データが端末・ブラウザ間で共有されない**：localStorageはそのブラウザ専用。他のPC/スマホからは同じデータが見えない。
3. **ログインが安全でない**：ID/PWがフロントのJSに直書き。誰でもソースを見れば分かる状態。
4. **サーバー・データベースが無い**：現状は完全にクライアントサイドのデモ。

---

## 6. 次にやりたいこと（相談したいテーマ）

**バックエンド構築**で上記の課題を解決したい。具体的には：
- 画像は**ファイルストレージ**に実ファイルとして保存し、DBにはURLだけ記録 → 容量問題の解消
- データを**サーバー側のデータベース**に置き、全端末で共有
- **サーバー側の安全なログイン認証**に置き換え

検討中の方針：初心者向けに **Supabase**（DB＋ストレージ＋認証が一体のマネージドサービス）を使う案。
データ読み書きが `store.js`（GGStore）に集約されているため、**主に store.js をlocalStorageからSupabase呼び出しへ書き換えれば、画面側はほぼ変更不要**な設計になっている。

### ChatGPTに相談したいこと（例）
- Supabase 方式と 自前サーバー（Node.js等）方式のどちらが良いか
- Supabase を使う場合の具体的な手順（テーブル設計、ストレージ設定、認証、store.js の書き換え方）
- フロントの公開（ホスティング）方法
- 費用感

---

## 7. 技術メモ（補足）
- 画像・ロゴは元サイトのCDN（static.wixstatic.com）のURLを直接参照している箇所がある（自分の店舗のため利用可）
- データ初期化方法：ブラウザのコンソールで `localStorage.removeItem('gg_data_v1')` を実行し再読み込み
- フォント：Google Fonts（Cormorant Garamond / Shippori Mincho B1）をヒーロー・見出しに使用

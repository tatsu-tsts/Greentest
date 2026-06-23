# Green&Green サイト 本番移行設計書（Xserver / PHP / MySQL）

> 目的：localStorage 版の現サイトを、Xserver 上で PHP＋MySQL＋uploadsフォルダで動く
> 本番運用可能な構成へ移行するための設計書です。**この段階ではコードは書きません。**
> 初心者向けに、専門用語はその都度かみ砕いて説明します。

---

## 0. 用語ミニ辞典（先に読むと理解が早いです）

- **サーバーサイド／バックエンド**：利用者から見えない“裏方”の処理。Xserver上のPHPがこれを担当。
- **PHP**：サーバー上で動くプログラム言語。ブラウザではなくサーバーで実行され、結果だけ返す。
- **MySQL（マイエスキューエル）**：データを表（テーブル）の形でしまう倉庫＝データベース。Xserverに標準で付属。
- **API（エーピーアイ）**：フロント（ブラウザ）とバックエンド（PHP）が会話するための“窓口”。
  「メニュー一覧ちょうだい」と頼むと「はい、これです（JSON）」と返ってくる、注文カウンターのイメージ。
- **JSON（ジェイソン）**：データをやり取りするときの共通フォーマット（文字の書式）。今のGGStoreの形に近い。
- **ハッシュ化**：パスワードを元に戻せない暗号のような文字に変換すること。盗まれても中身が分からない。
- **セッション**：「この人はログイン済み」という状態をサーバーが一定時間覚えておく仕組み。
- **同期 / 非同期**：今のlocalStorageは“その場で即”データが返る（同期）。サーバー通信は“少し待ってから”返る（非同期）。
  ここが移行で一番大事な変化点です（詳細は第8章）。

---

## 1. 現在の構成の分析

### 1-1. いまの仕組み
- フロント：HTML / CSS / JavaScript のみ。ビルド不要。
- データ：すべてブラウザ内の **localStorage（キー `gg_data_v1`）** に保存。
- `GGStore`（js/store.js）：データの読み書きを一手に引き受ける“データ層”。
  `list / get / add / update / remove` の5メソッドで全コレクションを操作。
- `GGSite`（js/site.js）：取得したデータを画面に描画する“表示層”。
- 管理画面（admin/）：メニュー・季節限定・店舗・お知らせ・問い合わせを編集。認証はJSに直書き。
- 画像：アップロード画像を Base64（文字列化）にして localStorage に保存。

### 1-2. 良い点（活かせる資産）
- **データアクセスが `GGStore` に集約**されている。→ ここだけ差し替えれば移行できる設計。
- 画面（HTML）と表示ロジック（GGSite）はデータの“出どころ”を意識していない。→ ほぼ変更不要。
- コレクション構造（shops / salads / donburi / drinks / seasonal / news / inquiries）が明確。

### 1-3. 問題点と「本当の原因」
| 問題 | 直接の原因 | 移行後の解決方法 |
|---|---|---|
| 画像容量の上限 | 画像をBase64でlocalStorage（約5MB）に保存 | 画像は uploads フォルダに実ファイル保存、DBにはURLのみ |
| 端末間でデータ共有できない | localStorageはブラウザごとに独立 | MySQLに保存し、全端末が同じDBを参照 |
| 認証が脆弱 | ID/PWがフロントJSに直書き | PHPのサーバー側認証＋パスワードハッシュ化＋セッション |
| 問い合わせがサーバーに残らない | 送信先がlocalStorageのみ | 問い合わせをMySQLに保存（必要ならメール通知も追加可） |

---

## 2. Xserver での最適な構成

XserverはPHPとMySQLが標準で使えるレンタルサーバーなので、**追加の月額サービスなしで全要件を満たせます。**

### 2-1. 全体像（データの流れ）
```
[ブラウザ：フロント/管理画面]
        │  ① fetchでAPIに依頼（JSON）
        ▼
[Xserver：PHP（api.php＝窓口）]
        │  ② SQLでデータ出し入れ
        ▼
[MySQL：データ倉庫]   [uploads/：画像の実ファイル置き場]
```
- 画像は uploads フォルダに保存し、DBには「/uploads/menu/xxxx.jpg」のような**URLだけ**記録。
- 管理画面の操作（追加/編集/削除）は、ログイン済みの人だけPHPが受け付ける。

### 2-2. Xserver側で用意するもの（管理パネルで設定）
- **MySQLデータベース**を1つ作成（例：`greengreen`）と、接続用ユーザー＆パスワード。
- **phpMyAdmin**（XserverのDB管理画面）でテーブルを作成。
- **独自ドメイン or 初期ドメイン**に **無料SSL（HTTPS化）** を設定（ログインを安全にするため必須）。
- PHPのバージョンは新しめ（8系）を選択。

---

## 3. フォルダ構成（Xserverの公開フォルダ内）

公開フォルダ（例：`/public_html/`）の中を次のように整理します。

```
public_html/
├─ index.html              フロント各ページ（現状のまま）
├─ menu.html / shop.html / ... （現状のHTMLを流用）
├─ css/style.css
├─ js/
│   ├─ site.js              （ほぼ現状のまま）
│   └─ store.js             ★PHP API版に書き換え（第8章）
│
├─ api/                    ★新規：バックエンドの窓口（PHP）
│   ├─ index.php            APIの入口（どの処理かを振り分ける）
│   ├─ config.php           DB接続情報など（外部から読めないよう保護）
│   ├─ db.php               DB接続の共通処理
│   ├─ auth.php             ログイン/ログアウト/ログイン確認
│   ├─ upload.php           画像アップロード処理
│   └─ （各コレクション処理）
│
├─ admin/                  管理画面（現状のUIを維持）
│   ├─ login.html / index.html / menu.html / ...
│   ├─ css/admin.css
│   └─ js/admin.js          （認証まわりをAPI連携に調整）
│
└─ uploads/                ★新規：画像の実ファイル置き場
    ├─ menu/
    ├─ news/
    └─ shops/
```

### セキュリティ上の注意（フォルダ）
- `api/config.php`（DBのパスワードが入る）は **`.htaccess` で外部アクセス禁止**にする。
- `uploads/` は **PHPが実行されない設定（.htaccess）**にし、画像置き場が乗っ取られないようにする。

---

## 4. MySQL テーブル設計

現在のコレクションをそのままテーブルにします。各テーブルに `id`（自動採番）と作成/更新日時を持たせます。

### 4-1. テーブル一覧
| テーブル名 | 役割 | 画像 |
|---|---|---|
| `admin_users` | 管理者アカウント | - |
| `salads` | サラダボウル | 1枚（URL列） |
| `donburi` | サラダ丼 | 1枚（URL列） |
| `drinks` | ドリンク | 1枚（URL列） |
| `seasonal` | 季節限定メニュー | 1枚（URL列） |
| `news` | お知らせ | 1枚（URL列） |
| `shops` | 店舗 | 複数 → 別テーブル |
| `shop_images` | 店舗の画像（複数） | shops と紐付け |
| `inquiries` | 問い合わせ／応募 | - |

> ポイント：店舗だけ画像が複数なので、`shops` 本体とは分けて `shop_images` という
> “画像専用テーブル”を作り、「どの店舗の・何番目の画像か」を記録します（並び順も保持）。

### 4-2. 主なカラム設計（列の定義）

**admin_users**（管理者）
- id（整数・主キー・自動採番）
- username（文字列・ログインID）
- password_hash（文字列・ハッシュ化済みパスワード）
- created_at（日時）

**salads / donburi / drinks**（メニュー系：構造は共通）
- id, name（名称）, price（価格・整数）, description（説明）, ingredients（食材）
- category（drinksのみ使用：種別）
- image_url（画像URL・1枚）
- sort_order（並び順・整数）, created_at, updated_at

**seasonal**（季節限定）
- id, season（シーズン名）, name, description
- start_date（販売開始日）, end_date（販売終了日）
- active（公開フラグ・0/1）, image_url, sort_order, created_at, updated_at

**news**（お知らせ）
- id, post_date（日付）, category, title, body（本文）
- image_url, published（公開フラグ・0/1）, created_at, updated_at

**shops**（店舗）
- id, name, address, tel, hours
- （将来拡張）access（アクセス）, map_url（GoogleマップURL）, delivery_info, notice
- sort_order, created_at, updated_at

**shop_images**（店舗の複数画像）
- id, shop_id（どの店舗か：shops.id と紐付け）
- image_url, sort_order（並び順。0番目がメイン）

**inquiries**（問い合わせ／応募）
- id, received_at（受信日時）, type（「お問い合わせ」/「採用応募」）
- company, last_name, first_name, email, tel, address, birth, message
- status（「未対応」/「対応済」）, created_at

> 既存のJSのキー名（例：`firstName`）とDBの列名（例：`first_name`）は表記が異なります。
> どちらに合わせるかは第8章で扱います（APIで変換すれば画面側は今のままにできます）。

---

## 5. API 設計

フロントとPHPの“会話ルール”を決めます。今の `GGStore` の5メソッドにそのまま対応させます。

### 5-1. 基本の考え方
- 窓口は `api/`。「種類（コレクション）」と「動作」を指定して呼びます。
- やり取りは **JSON**。返事は必ず `{ ok: true, data: ... }` か `{ ok: false, error: "..." }` の形に統一。

### 5-2. データ操作API（GGStoreに対応）
| GGStoreメソッド | 動作 | 呼び方（例） | 返るもの |
|---|---|---|---|
| `list(coll)` | 一覧取得 | GET `api/?type=salads` | 配列 |
| `get(coll,id)` | 1件取得 | GET `api/?type=salads&id=12` | オブジェクト |
| `add(coll,item)` | 追加 | POST `api/?type=salads`（本文にJSON） | 追加結果 |
| `update(coll,id,patch)` | 更新 | POST `api/?type=salads&id=12&_method=update` | 更新結果 |
| `remove(coll,id)` | 削除 | POST `api/?type=salads&id=12&_method=delete` | 削除結果 |

> 補足：本来は更新=PUT、削除=DELETE という“動詞”を使いますが、初心者には POST に
> `_method` を添える方式が分かりやすく、レンタルサーバーでも安定して動きます。

### 5-3. 認証API
- `POST api/auth.php?action=login` … ID/PWを送る → 正しければログイン状態にする
- `POST api/auth.php?action=logout` … ログアウト
- `GET  api/auth.php?action=check` … 今ログインしているか確認

### 5-4. 画像アップロードAPI
- `POST api/upload.php` … 画像ファイルと種類（menu/news/shops）を送る
  → uploadsに保存し、`{ ok:true, url:"/uploads/menu/xxxx.jpg" }` を返す

### 5-5. 権限ルール
- **読み取り（list/get）**：誰でもOK（公開ページで使うため）。ただし `inquiries` だけは管理者のみ。
- **書き込み（add/update/remove）と upload**：**ログイン済みの管理者のみ**。

---

## 6. 認証設計

### 6-1. 流れ（ログイン）
1. 管理者が login 画面でID/PWを入力。
2. PHPがDBの `admin_users` を調べ、`password_verify` でパスワード照合（ハッシュ化対応）。
3. 一致したら **セッション**に「ログイン済み」を記録。以後、管理APIはこのセッションを確認して許可。

### 6-2. セキュリティの要点（初心者向け）
- パスワードは必ず **ハッシュ化して保存**（`password_hash`）。生のパスワードはDBに入れない。
- 管理画面の各ページとすべての書き込みAPIは、**最初にログイン確認**してから処理。
- 通信は **HTTPS（SSL）必須**。平文だとID/PWを盗まれる恐れ。
- 余裕があれば **CSRF対策**（不正な代理リクエスト防止のトークン）を追加。
- 最初の管理者アカウントは、用意した小さなセットアップ用ページか phpMyAdmin で1回だけ登録。

---

## 7. 画像アップロード設計

### 7-1. 流れ
1. 管理画面で画像を選ぶ → `upload.php` にファイルを送信。
2. PHPがチェック：**拡張子・MIMEタイプ（jpg/png/webp等）と容量上限**を確認。
3. ファイル名は**重複しない名前に変更**（例：日時＋ランダム）して `uploads/{種類}/` に保存。
4. 保存先URL（例 `/uploads/news/20260622_ab12.jpg`）を返す。
5. そのURLを、各レコードの `image_url`（店舗は `shop_images`）としてDBに保存。

### 7-2. 設計ルール
- 保存先は種類別フォルダ：`/uploads/menu/`, `/uploads/news/`, `/uploads/shops/`。
- **保存前にサーバー側でもリサイズ/圧縮**するとさらに安全＆軽量（フロントの圧縮と二重で安心）。
- **削除時の掃除**：レコードを削除したら、対応する画像ファイルも削除（不要ファイルの蓄積防止）。
- `uploads/` は **PHP実行禁止**（.htaccess）。アップロードされた不正ファイルが動かないようにする。
- 容量上限はXserverのPHP設定（`upload_max_filesize` など）に合わせて調整。

---

## 8. GGStore の移行方法（最重要）

### 8-1. 方針
`GGStore` の **メソッド名（list/get/add/update/remove）はそのまま維持**し、
中身を「localStorageを読む」から「APIをfetchで呼ぶ」に置き換えます。
画面側（GGSite）からの呼び出し方を、できる限り変えないのが狙いです。

### 8-2. ただし“同期→非同期”という大きな変化がある
- 今：`var list = GGStore.list('salads')` … その場で即、結果が返る（同期）。
- 後：サーバー通信は**少し待つ**ため、結果は“あとで届く約束（Promise）”になる（非同期）。
  → 呼び出し側は `const list = await GGStore.list('salads')` のように **`await` を付ける**必要がある。

これが**移行で一番手を入れる部分**です。とはいえ、データ取得は `GGSite` の各描画関数に
集約されているので、**その関数を `async` にして `await` を足す**のが中心的な作業になります。

### 8-3. データ形式の橋渡し
- DBの列名（`first_name`）と現在のJSキー（`firstName`）の違いは、**APIの中で変換**して
  今のフロントが期待する形（GGStoreの現行オブジェクト）で返すようにします。
  → こうすると **画面側のコードをほぼ触らずに済みます。**

### 8-4. 既存データの引っ越し
- 今 localStorage に入っているデータ（特に手入力したメニューやお知らせ）は、
  **一度JSONで書き出し → 整形 → MySQLへ取り込み**します（初回だけの作業）。
- Base64で持っている画像は、**いったんファイルとして書き出して uploads に置き、URLに変換**します。

---

## 9. 作業手順（優先順位順）

> 「動かせる最小単位」を少しずつ積み上げる順番にしています。各段階で動作確認を。

**フェーズ1：土台づくり**
1. XserverでMySQLデータベースとユーザーを作成。HTTPS（SSL）を有効化。
2. phpMyAdmin で第4章のテーブルを作成。
3. フォルダ構成（api / uploads と .htaccess）を用意。

**フェーズ2：読み取りだけ動かす**
4. 一覧取得API（list）と1件取得API（get）を作る。
5. `GGStore` を「読み取りだけ」API版に差し替え、公開ページ（メニュー/店舗/お知らせ）が
   DBから表示されることを確認（ここで非同期対応＝awaitの調整も実施）。
6. 初期データ（仮の3店舗・メニュー等）をDBへ投入。

**フェーズ3：認証**
7. 管理者テーブルに最初のアカウントを登録（ハッシュ化）。
8. ログイン/ログアウト/ログイン確認APIを作り、管理画面のログインをサーバー認証に変更。

**フェーズ4：書き込み＆画像**
9. 追加/更新/削除API（add/update/remove）を作る（管理者のみ許可）。
10. 画像アップロードAPI（upload.php）と uploads 保存を実装。管理画面の画像欄をURL保存方式に。
11. 管理画面の各機能（メニュー/季節限定/店舗/お知らせ/問い合わせ）をAPI連携に切り替え。

**フェーズ5：問い合わせ＆仕上げ**
12. 公開フォーム（問い合わせ/応募）の送信先をAPI（inquiriesへ保存）に変更。必要ならメール通知。
13. 既存localStorageデータと画像の移行（初回のみ）。
14. 全ページ通し動作確認 → セキュリティ点検 → 本番公開。

---

## 10. リスクと注意点

- **同期→非同期の改修が最大の山**：`await` の付け忘れで「データが表示されない／一瞬空になる」が起きやすい。
  描画関数を `async` 化し、読み込み中表示を入れると安全（第8章）。
- **SQLインジェクション**：入力値を直接SQLに混ぜると乗っ取られる。**プリペアドステートメント（値を別枠で渡す方式）**を必ず使う。
- **XSS（表示時の不正スクリプト）**：DBの値を画面に出すときはエスケープ（現GGSiteの`esc`を踏襲）。
- **ファイルアップロードの悪用**：拡張子・MIME・容量を検証。uploadsはPHP実行禁止。
- **HTTPS未設定のままログインしない**：必ず先にSSLを有効化。
- **バックアップ**：DBと uploads を定期バックアップ（Xserverの自動バックアップ＋手動エクスポート）。
- **DB接続情報の流出防止**：`config.php` を公開フォルダ直下に置くなら .htaccess で必ず保護。
- **移行は一気にやらない**：localStorage版を残したまま、別フォルダ/サブドメインで新版を作り、
  問題なければ切り替える方式が安全。
- **文字コード**：DB・テーブル・接続を **utf8mb4** で統一（日本語・絵文字対策）。

---

## まとめ（この設計のいちばんの利点）
現サイトは **データアクセスが GGStore に集約**され、**画面とデータが分離**されています。
そのため本番化は「GGStoreの中身をPHP APIに差し替える」ことが中心で、
**デザイン・ページ構成・管理画面UIを維持したまま移行できます。**
最初の関門は“非同期対応（await）”ですが、影響範囲はGGSiteの描画関数に限られます。

次のステップ：この設計でよければ、**フェーズ1〜2（テーブル作成とlist/get API、読み取り表示）**から
具体的に着手するのがおすすめです。

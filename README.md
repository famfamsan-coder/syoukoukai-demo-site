# 商品券対象店舗マップ

町内の商品券対象店舗を地図と一覧で確認できるスマホ向けWebアプリです。

> **データについて：** 現在は実店舗データ（69件）に差し替え済みです。各店舗の緯度・経度（lat/lng）は今後精査・入力予定です。座標が入力されると自動的に地図ピンと「Googleマップで開く」が有効になります。

## 機能

- OpenStreetMap + Leaflet による店舗マップ表示
- 現在地取得（ブラウザ Geolocation API）→ 近い順に並び替え
- 店舗名キーワード検索・地区絞り込み・業種絞り込み
- 店舗カードタップで詳細表示
- 「Googleマップで開く」ボタンで経路案内
- 位置情報拒否時も全店舗閲覧可能

## 技術スタック

- **Next.js 15+** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Leaflet / React-Leaflet** (OpenStreetMap、完全無料)
- **Vercel** 無料枠でデプロイ可能

---

## ローカル起動方法

### 前提条件
- Node.js 18以上
- npm

### 手順

```bash
# 依存パッケージをインストール
npm install

# 開発サーバー起動
npm run dev
```

ブラウザで `http://localhost:3000` を開く。

---

## 店舗座標の一括取得（ジオコーディング）

`data/stores.json` 内の `lat/lng` が `null` の店舗に対して、住所から座標を自動取得できます。
OpenStreetMap の **Nominatim**（無料）を使用します。

```bash
npm run geocode
```

### 動作内容
1. `lat/lng` が `null` の店舗のみを処理（既存座標はそのまま）
2. 住所をそのまま検索 → ヒットしなければビル名を除去して再検索 → それでも失敗なら地区名のみで検索（3段階フォールバック）
3. 1件ごとに1.2秒待機（Nominatim のレート制限対応）
4. 取得成功した座標を `stores.json` に自動書き込み
5. 最後に「成功件数 / 失敗件数 / 未取得店舗一覧」を表示

### 未取得店舗への対応
スクリプト実行後も `lat/lng` が `null` のままの店舗は、Googleマップで住所を検索して
URL の `@35.XXXX,139.XXXX` から座標を確認し、`stores.json` に手動入力してください。

---

## Vercel デプロイ方法

1. [Vercel](https://vercel.com) にアカウントを作成してログイン
2. 「New Project」→ GitHubリポジトリを連携してインポート
3. 設定はデフォルトのまま「Deploy」をクリック
4. デプロイ完了後、表示されたURLでアクセス可能

> ※ 環境変数は不要です。APIキーなし・完全無料構成です。

---

## 店舗データの更新方法

店舗データは `data/stores.json` で管理しています。

### ファイル形式

```json
[
  {
    "id": "001",
    "name": "店舗名",
    "address": "住所（都道府県から）",
    "district": "地区名（例: 平井、大久野）",
    "category": "業種（例: 飲食店、薬局）",
    "phone": "電話番号（不要な場合は空文字）",
    "lat": 35.7878,
    "lng": 139.2556,
    "note": "備考（不要な場合は空文字）",
    "published": true
  }
]
```

### 更新手順

1. `data/stores.json` を編集して店舗を追加・変更・削除
2. `published: false` にすると一覧・地図に表示されなくなる
3. `lat` / `lng`（緯度・経度）はGoogleマップで住所を検索 → URLや「この場所を共有」から取得可能
4. ファイルを保存してGitHubにプッシュ → Vercelが自動再デプロイ

### 緯度・経度の調べ方

Googleマップで対象住所を検索し、URLの `@35.XXXX,139.XXXX` の部分を使用。
または右クリック → 「この場所について」で座標をコピー。

---

## ディレクトリ構成

```
/
├── app/
│   ├── page.tsx          # メインページ
│   ├── layout.tsx        # レイアウト・メタデータ
│   └── globals.css       # グローバルスタイル
├── components/
│   ├── Header.tsx         # ヘッダー・現在地ボタン
│   ├── SearchFilters.tsx  # 検索・絞り込み
│   ├── StoreMap.tsx       # Leaflet地図
│   ├── StoreMapWrapper.tsx # SSR対応ラッパー
│   ├── StoreList.tsx      # 店舗一覧
│   ├── StoreCard.tsx      # 店舗カード
│   └── StoreDetailSheet.tsx # 詳細シート（モーダル）
├── lib/
│   ├── distance.ts        # Haversine距離計算
│   ├── googleMaps.ts      # GoogleマップURL生成
│   └── storeFilters.ts    # フィルタリング処理
├── types/
│   └── store.ts           # 型定義
└── data/
    └── stores.json        # 店舗データ（ここを編集）
```

---

## Deploy

このプロジェクトは Next.js で作成されています。

**Vercelで公開する場合**

1. Vercelにログイン
   https://vercel.com

2. **Add New Project** をクリック

3. GitHubリポジトリを選択
   `syoukoukai-demo-site`

4. **Deploy** をクリック
   自動で公開されます。

---

## 今後の拡張案

- **CSV インポート機能**: `stores.json` の代わりにCSVを読み込む管理ページ
- **管理画面**: ログイン付きで店舗をWeb上から編集・追加
- **PWA 対応**: `manifest.json` と Service Worker でオフライン動作・インストール対応
- **お気に入り機能**: LocalStorage でよく行く店舗を保存
- **地区別ページ**: 地区ごとのURLで直リンク共有
- **Supabase 連携**: JSONファイルをDBに移行し動的更新に対応

/**
 * stores.json の lat/lng が null の店舗に対して
 * 国土地理院（GSI）住所検索APIで住所→座標を取得し、stores.json に書き戻すスクリプト
 *
 * 実行: npm run geocode
 *
 * GSI API: https://msearch.gsi.go.jp/address-search/AddressSearch?q=ADDRESS
 * - 日本国内住所専用・無料・登録不要
 * - GeoJSON 形式で返す（coordinates は [lng, lat] の順）
 */

import fs from "fs";
import path from "path";

// ----------------------------------------------------------------
// 設定
// ----------------------------------------------------------------

const STORES_PATH = path.join(process.cwd(), "data", "stores.json");

/** リクエスト間隔（ms）*/
const WAIT_MS = 500;

/**
 * 以前の Nominatim ジオコーディングで付いてしまった
 * 地区レベルの誤った代表座標。これらはリセットして再取得する。
 */
const BAD_CENTROIDS: Array<{ lat: number; lng: number }> = [
  { lat: 35.738788,  lng: 139.266575  }, // 平井 地区代表点
  { lat: 35.7536986, lng: 139.2326459 }, // 大久野 地区代表点
];

// ----------------------------------------------------------------
// 型定義
// ----------------------------------------------------------------

type Store = {
  id: string;
  name: string;
  address: string;
  district: string;
  category?: string;
  phone?: string;
  lat: number | null;
  lng: number | null;
  note?: string;
  published: boolean;
};

type GsiFeature = {
  geometry: { coordinates: [number, number]; type: string };
  type: string;
  properties: { addressCode: string; title: string };
};

// ----------------------------------------------------------------
// ユーティリティ
// ----------------------------------------------------------------

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** ビル名・階数などを除去する */
function stripBuildingInfo(address: string): string {
  return address.split(" ")[0].trim();
}

/** 誤った代表座標かどうか判定する */
function isBadCentroid(lat: number | null, lng: number | null): boolean {
  if (lat === null || lng === null) return false;
  return BAD_CENTROIDS.some(
    (c) => Math.abs(c.lat - lat) < 0.000001 && Math.abs(c.lng - lng) < 0.000001
  );
}

/**
 * 国土地理院 住所検索API で1件検索する
 * ヒットしなければ null を返す
 */
async function gsiSearch(
  query: string
): Promise<{ lat: number; lng: number } | null> {
  const url =
    "https://msearch.gsi.go.jp/address-search/AddressSearch?q=" +
    encodeURIComponent(query);

  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.error(`    HTTP ${res.status}: ${url}`);
      return null;
    }
    const data = (await res.json()) as GsiFeature[];
    if (!Array.isArray(data) || data.length === 0) return null;

    // GeoJSON の coordinates は [lng, lat] の順
    const [lng, lat] = data[0].geometry.coordinates;
    return { lat, lng };
  } catch (err) {
    console.error(`    fetch エラー: ${err}`);
    return null;
  }
}

/**
 * 3段階フォールバックで座標を取得する
 *
 * 1. フル住所（ビル名あり）
 * 2. ビル名を除去した住所
 * 3. 番地の枝番を除去した住所（例: 2161-10 → 2161）
 */
async function geocodeWithFallback(
  store: Store
): Promise<{ lat: number; lng: number; usedQuery: string } | null> {
  const stripped = stripBuildingInfo(store.address);
  // 枝番除去: "平井2161-10" → "平井2161"
  const noSubNumber = stripped.replace(/-\d+$/, "");

  const queries: { label: string; q: string }[] = [];
  queries.push({ label: "フル住所", q: store.address });
  if (stripped !== store.address) {
    queries.push({ label: "ビル名除去", q: stripped });
  }
  if (noSubNumber !== stripped) {
    queries.push({ label: "枝番除去", q: noSubNumber });
  }

  for (const { label, q } of queries) {
    await sleep(WAIT_MS);
    const result = await gsiSearch(q);
    if (result) {
      return { ...result, usedQuery: `[${label}] ${q}` };
    }
  }
  return null;
}

// ----------------------------------------------------------------
// メイン処理
// ----------------------------------------------------------------

async function main() {
  console.log("=== 店舗座標取得スクリプト（国土地理院 GSI API） ===\n");

  // stores.json を読み込む
  const raw = fs.readFileSync(STORES_PATH, "utf-8");
  const stores: Store[] = JSON.parse(raw);

  // ---- 誤った代表座標をリセット ----
  let resetCount = 0;
  for (const store of stores) {
    if (isBadCentroid(store.lat, store.lng)) {
      store.lat = null;
      store.lng = null;
      resetCount++;
    }
  }
  if (resetCount > 0) {
    console.log(`⚠  誤った代表座標をリセット: ${resetCount}件 → null に変更\n`);
  }

  const targets = stores.filter((s) => s.lat === null || s.lng === null);
  const skipped = stores.length - targets.length;

  console.log(`全店舗数    : ${stores.length}件`);
  console.log(`座標あり    : ${skipped}件（スキップ）`);
  console.log(`座標なし    : ${targets.length}件（処理対象）\n`);

  if (targets.length === 0) {
    console.log("すべての店舗に座標が設定されています。");
    return;
  }

  let successCount = 0;
  let failCount = 0;
  const failedStores: { id: string; name: string }[] = [];

  for (let i = 0; i < stores.length; i++) {
    const store = stores[i];
    if (store.lat !== null && store.lng !== null) continue;

    const targetIndex = targets.findIndex((t) => t.id === store.id) + 1;
    process.stdout.write(
      `[${targetIndex}/${targets.length}] ${store.name} ... `
    );

    const result = await geocodeWithFallback(store);

    if (result) {
      stores[i].lat = result.lat;
      stores[i].lng = result.lng;
      successCount++;
      console.log(
        `✓ (${result.lat.toFixed(5)}, ${result.lng.toFixed(5)})  ← ${result.usedQuery}`
      );
    } else {
      failCount++;
      failedStores.push({ id: store.id, name: store.name });
      console.log("✗ 取得失敗");
    }
  }

  // stores.json を上書き保存
  const updated = JSON.stringify(stores, null, 2);
  fs.writeFileSync(STORES_PATH, updated, "utf-8");
  console.log("\nstores.json を更新しました。\n");

  // ---- 結果サマリー ----
  console.log("=== 結果サマリー ===");
  console.log(`成功 : ${successCount}件`);
  console.log(`失敗 : ${failCount}件`);
  console.log(`スキップ（既存座標）: ${skipped}件`);

  if (failedStores.length > 0) {
    console.log("\n【未取得店舗一覧】");
    failedStores.forEach(({ id, name }) => {
      console.log(`  ID:${id}  ${name}`);
    });
    console.log(
      "\n※ 未取得の店舗は stores.json の lat/lng が null のままです。"
    );
    console.log(
      "  Googleマップで住所を確認し、手動で lat/lng を入力してください。"
    );
  } else {
    console.log("\n全店舗の座標取得が完了しました！");
  }
}

main().catch((err) => {
  console.error("スクリプトエラー:", err);
  process.exit(1);
});

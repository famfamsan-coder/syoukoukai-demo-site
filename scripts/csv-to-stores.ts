/**
 * CSVファイルから stores.json を更新するスクリプト
 *
 * 使い方:
 *   npm run import-csv
 *   npm run import-csv -- --file data/my_stores.csv   # ファイル指定
 *   npm run import-csv -- --overwrite                  # 既存データを完全上書き
 *
 * CSVフォーマット（1行目はヘッダー必須）:
 *   id,name,address,district,category,phone,hours,note,published
 *
 * - lat/lng は自動ジオコーディング（geocode スクリプト）で付与するため CSV には不要
 * - published は "true"/"false" または "1"/"0"（省略時は true）
 * - 既存の id と一致する行は上書き更新、新しい id は末尾に追加
 * - lat/lng は既存値を保持（CSV に lat/lng 列があれば使用）
 */

import fs from "fs";
import path from "path";

// ----------------------------------------------------------------
// 設定
// ----------------------------------------------------------------

const STORES_PATH = path.join(process.cwd(), "data", "stores.json");
const DEFAULT_CSV  = path.join(process.cwd(), "data", "stores_import.csv");

// ----------------------------------------------------------------
// 型定義
// ----------------------------------------------------------------

type Store = {
  id: string;
  name: string;
  address: string;
  district: string;
  category: string;
  phone: string;
  lat: number | null;
  lng: number | null;
  hours: string;
  note: string;
  published: boolean;
};

// ----------------------------------------------------------------
// CSV パーサー（外部依存なし）
// ----------------------------------------------------------------

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]);
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const values = splitCsvLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h.trim()] = (values[idx] ?? "").trim();
    });
    rows.push(row);
  }
  return rows;
}

/** RFC 4180 準拠のCSV行分割（ダブルクォート内のカンマを無視） */
function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuote = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuote && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuote = !inQuote;
      }
    } else if (ch === "," && !inQuote) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function parseBool(val: string, fallback = true): boolean {
  if (val === "" || val === undefined) return fallback;
  return val === "true" || val === "1";
}

function parseNumber(val: string): number | null {
  const n = parseFloat(val);
  return isNaN(n) ? null : n;
}

// ----------------------------------------------------------------
// メイン処理
// ----------------------------------------------------------------

function main() {
  // コマンドライン引数の解析
  const args = process.argv.slice(2);
  const fileIdx = args.indexOf("--file");
  const csvPath = fileIdx !== -1 ? args[fileIdx + 1] : DEFAULT_CSV;
  const overwrite = args.includes("--overwrite");

  console.log("=== CSV → stores.json インポートスクリプト ===\n");

  if (!fs.existsSync(csvPath)) {
    console.error(`エラー: CSVファイルが見つかりません: ${csvPath}`);
    console.error(`\nテンプレートを生成するには: npm run export-csv-template`);
    process.exit(1);
  }

  // CSV を読み込む
  const csvText = fs.readFileSync(csvPath, "utf-8");
  const rows = parseCsv(csvText);
  console.log(`CSVファイル: ${csvPath}`);
  console.log(`CSV行数: ${rows.length}件\n`);

  if (rows.length === 0) {
    console.error("エラー: CSVにデータ行がありません。");
    process.exit(1);
  }

  // 必須列チェック
  const required = ["id", "name", "address", "district"];
  const headers = Object.keys(rows[0]);
  const missing = required.filter((r) => !headers.includes(r));
  if (missing.length > 0) {
    console.error(`エラー: 必須列が不足しています: ${missing.join(", ")}`);
    console.error(`現在の列: ${headers.join(", ")}`);
    process.exit(1);
  }

  // CSV行をStoreオブジェクトに変換
  const csvStores: Store[] = rows.map((row) => ({
    id:        row.id,
    name:      row.name,
    address:   row.address,
    district:  row.district,
    category:  row.category  ?? "",
    phone:     row.phone     ?? "",
    lat:       row.lat       ? parseNumber(row.lat)  : null,
    lng:       row.lng       ? parseNumber(row.lng)  : null,
    hours:     row.hours     ?? "",
    note:      row.note      ?? "",
    published: parseBool(row.published ?? "true"),
  }));

  if (overwrite) {
    // 完全上書きモード
    fs.writeFileSync(STORES_PATH, JSON.stringify(csvStores, null, 2), "utf-8");
    console.log(`✓ stores.json を完全上書きしました（${csvStores.length}件）`);
    return;
  }

  // マージモード（既存データを保持しつつ更新）
  const existing: Store[] = fs.existsSync(STORES_PATH)
    ? JSON.parse(fs.readFileSync(STORES_PATH, "utf-8"))
    : [];

  const existingMap = new Map(existing.map((s) => [s.id, s]));

  let addCount    = 0;
  let updateCount = 0;

  for (const csvStore of csvStores) {
    const prev = existingMap.get(csvStore.id);
    if (prev) {
      // 既存店舗: 更新（lat/lngはCSVに値がなければ既存を保持）
      existingMap.set(csvStore.id, {
        ...prev,
        ...csvStore,
        lat: csvStore.lat ?? prev.lat,
        lng: csvStore.lng ?? prev.lng,
      });
      updateCount++;
    } else {
      // 新規店舗: 追加
      existingMap.set(csvStore.id, csvStore);
      addCount++;
    }
  }

  const merged = Array.from(existingMap.values());
  fs.writeFileSync(STORES_PATH, JSON.stringify(merged, null, 2), "utf-8");

  console.log(`✓ stores.json を更新しました`);
  console.log(`  更新: ${updateCount}件 / 追加: ${addCount}件 / 合計: ${merged.length}件`);
  if (addCount > 0) {
    console.log(`\n💡 新規追加店舗の座標は以下で自動取得できます:`);
    console.log(`   npm run geocode`);
  }
}

main();

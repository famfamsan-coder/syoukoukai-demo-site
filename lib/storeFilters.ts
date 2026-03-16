/**
 * 店舗フィルタリングユーティリティ
 */

import { Store, StoreWithDistance, FilterState } from "@/types/store";
import { calcDistance } from "./distance";

/**
 * 公開済み店舗のみ取得
 */
export function getPublishedStores(stores: Store[]): Store[] {
  return stores.filter((s) => s.published);
}

/**
 * 距離情報を付加してソート
 * lat/lng が null の店舗は distance=undefined のまま末尾に並ぶ
 */
export function addDistanceAndSort(
  stores: Store[],
  userLat: number,
  userLng: number
): StoreWithDistance[] {
  return stores
    .map((store) => ({
      ...store,
      // 座標が未設定の場合は距離を計算しない
      distance:
        store.lat !== null && store.lng !== null
          ? calcDistance(userLat, userLng, store.lat, store.lng)
          : undefined,
    }))
    .sort((a, b) => {
      // 距離が取れているものを先に、未設定は末尾
      if (a.distance === undefined && b.distance === undefined) return 0;
      if (a.distance === undefined) return 1;
      if (b.distance === undefined) return -1;
      return a.distance - b.distance;
    });
}

/**
 * "HH:MM-HH:MM" 形式の営業時間文字列を解析して現在時刻が範囲内か判定
 * 解析できない場合は true（不明として除外しない）
 */
function isOpenNow(hours?: string): boolean {
  if (!hours) return false;
  const match = hours.match(/(\d{1,2}):(\d{2})\s*[-~～]\s*(\d{1,2}):(\d{2})/);
  if (!match) return false;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const open  = parseInt(match[1]) * 60 + parseInt(match[2]);
  const close = parseInt(match[3]) * 60 + parseInt(match[4]);
  return cur >= open && cur < close;
}

/**
 * フィルタ条件で絞り込み
 */
export function filterStores(
  stores: StoreWithDistance[],
  filter: FilterState
): StoreWithDistance[] {
  return stores.filter((store) => {
    // キーワード検索（店舗名・住所・業種・備考）
    if (filter.keyword) {
      const kw = filter.keyword.toLowerCase();
      const matched =
        store.name.toLowerCase().includes(kw) ||
        store.address.toLowerCase().includes(kw) ||
        (store.category ?? "").toLowerCase().includes(kw) ||
        (store.note ?? "").toLowerCase().includes(kw);
      if (!matched) return false;
    }

    // 地区絞り込み
    if (filter.district && store.district !== filter.district) return false;

    // 業種絞り込み
    if (filter.category && store.category !== filter.category) return false;

    // 今開いている絞り込み
    if (filter.openNow && !isOpenNow(store.hours)) return false;

    return true;
  });
}

/**
 * 店舗リストからユニークな地区一覧を取得
 */
export function getDistricts(stores: Store[]): string[] {
  const set = new Set(stores.map((s) => s.district).filter(Boolean));
  return Array.from(set).sort();
}

/**
 * 店舗リストからユニークな業種一覧を取得
 */
export function getCategories(stores: Store[]): string[] {
  const set = new Set(
    stores.map((s) => s.category).filter((c): c is string => Boolean(c) && c !== "未分類")
  );
  return Array.from(set).sort();
}

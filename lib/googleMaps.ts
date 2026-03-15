/**
 * Googleマップ連携ユーティリティ
 */

/**
 * 店舗データからGoogleマップのURLを生成する
 *
 * - lat/lng がある場合 → 座標クエリ（精度が高い）
 *   例: https://www.google.com/maps/search/?api=1&query=35.7758,139.1987
 *
 * - lat/lng が null の場合 → 住所クエリ（Googleマップが住所検索）
 *   例: https://www.google.com/maps/search/?api=1&query=東京都西多摩郡日の出町平井2704
 */
export function buildGoogleMapsUrl(
  lat: number | null,
  lng: number | null,
  address: string
): string {
  const BASE = "https://www.google.com/maps/search/?api=1&query=";

  if (lat !== null && lng !== null) {
    // 座標が有効な場合は lat,lng で検索（最も精度が高い）
    return `${BASE}${lat},${lng}`;
  }

  // 座標がない場合は住所文字列で検索
  return `${BASE}${encodeURIComponent(address)}`;
}

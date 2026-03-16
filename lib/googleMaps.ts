/**
 * Googleマップ連携ユーティリティ
 */

/**
 * 店舗データからGoogleマップのURLを生成する
 *
 * 住所で検索することで、Googleマップが実際の店舗ピンを表示できるようにする。
 * 例: https://www.google.com/maps/search/?api=1&query=東京都西多摩郡日の出町平井2704
 */
export function buildGoogleMapsUrl(
  lat: number | null,
  lng: number | null,
  address: string
): string {
  const BASE = "https://www.google.com/maps/search/?api=1&query=";

  // 住所で検索（座標のみだと店舗ピンが立たないため）
  return `${BASE}${encodeURIComponent(address)}`;
}

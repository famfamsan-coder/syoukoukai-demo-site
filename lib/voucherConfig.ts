/**
 * 商品券の設定
 * 実際の有効期間に合わせて変更してください
 */
export const VOUCHER = {
  name: "日の出町商品券",
  /** 利用開始日 */
  startDate: new Date("2025-10-01"),
  /** 利用終了日 */
  endDate: new Date("2026-03-31"),
} as const;

/** 残り日数を返す（過去の場合は負の値、当日は0） */
export function getDaysRemaining(endDate: Date): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  return Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

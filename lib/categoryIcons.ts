/**
 * 業種ごとのアイコン・カラー定義
 * StoreCard、StoreDetailSheet、地図ピンで共通使用
 */

/** 業種 → 絵文字アイコン */
export const CATEGORY_ICON: Record<string, string> = {
  "飲食":           "🍽",
  "美容・理容":     "✂️",
  "建設・工事":     "🔨",
  "食料品・菓子":   "🍭",
  "食料品・青果":   "🥦",
  "食料品・農産物": "🌿",
  "電気・家電":     "⚡",
  "自動車":         "🚗",
  "不動産":         "🏠",
  "花・フラワー":   "🌸",
  "健康・医療":     "🩺",
  "小売":           "🛍",
  "衣料・小売":     "👗",
  "工芸・製造":     "🔧",
  "工芸品":         "🎨",
  "観光・レジャー": "🎣",
  "観光・宿泊":     "🏨",
  "観光・入浴施設": "♨️",
  "観光・文化":     "🏛",
  "観光・土産":     "🎁",
  "未分類":         "🏪",
};

/** 業種 → Tailwind クラス（背景+テキスト） */
export const CATEGORY_COLOR: Record<string, string> = {
  "飲食":           "bg-orange-100 text-orange-600",
  "美容・理容":     "bg-pink-100 text-pink-600",
  "建設・工事":     "bg-yellow-100 text-yellow-700",
  "食料品・菓子":   "bg-red-100 text-red-600",
  "食料品・青果":   "bg-green-100 text-green-700",
  "食料品・農産物": "bg-green-100 text-green-700",
  "電気・家電":     "bg-blue-100 text-blue-700",
  "自動車":         "bg-slate-100 text-slate-700",
  "不動産":         "bg-indigo-100 text-indigo-700",
  "花・フラワー":   "bg-pink-100 text-pink-500",
  "健康・医療":     "bg-red-100 text-red-600",
  "小売":           "bg-purple-100 text-purple-700",
  "衣料・小売":     "bg-violet-100 text-violet-700",
  "工芸・製造":     "bg-amber-100 text-amber-700",
  "工芸品":         "bg-amber-100 text-amber-700",
  "観光・レジャー": "bg-cyan-100 text-cyan-700",
  "観光・宿泊":     "bg-sky-100 text-sky-700",
  "観光・入浴施設": "bg-teal-100 text-teal-700",
  "観光・文化":     "bg-indigo-100 text-indigo-700",
  "観光・土産":     "bg-emerald-100 text-emerald-700",
  "未分類":         "bg-slate-100 text-slate-600",
};

/** 業種 → 地図ピン用の HEX カラー */
export const CATEGORY_PIN_COLOR: Record<string, string> = {
  "飲食":           "#f97316",
  "美容・理容":     "#ec4899",
  "建設・工事":     "#d97706",
  "食料品・菓子":   "#ef4444",
  "食料品・青果":   "#16a34a",
  "食料品・農産物": "#15803d",
  "電気・家電":     "#2563eb",
  "自動車":         "#475569",
  "不動産":         "#6366f1",
  "花・フラワー":   "#f472b6",
  "健康・医療":     "#dc2626",
  "小売":           "#9333ea",
  "衣料・小売":     "#7c3aed",
  "工芸・製造":     "#b45309",
  "工芸品":         "#92400e",
  "観光・レジャー": "#0891b2",
  "観光・宿泊":     "#0284c7",
  "観光・入浴施設": "#0d9488",
  "観光・文化":     "#4338ca",
  "観光・土産":     "#059669",
  "未分類":         "#6366f1",
};

/** 業種からアイコン文字を取得 */
export function getCategoryIcon(category?: string): string {
  if (!category) return "🏪";
  return CATEGORY_ICON[category] ?? "🏪";
}

/** 業種から Tailwind カラークラスを取得 */
export function getCategoryColor(category?: string): string {
  if (!category) return "bg-slate-100 text-slate-600";
  return CATEGORY_COLOR[category] ?? "bg-slate-100 text-slate-600";
}

/** 業種から地図ピン用カラーを取得 */
export function getCategoryPinColor(category?: string): string {
  if (!category) return "#6366f1";
  return CATEGORY_PIN_COLOR[category] ?? "#6366f1";
}

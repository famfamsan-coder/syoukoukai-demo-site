"use client";

/**
 * 商品券有効期間バナー
 */

import { VOUCHER, getDaysRemaining } from "@/lib/voucherConfig";

export default function VoucherBanner() {
  const days = getDaysRemaining(VOUCHER.endDate);
  const start = VOUCHER.startDate;
  const end   = VOUCHER.endDate;

  const fmt = (d: Date) =>
    `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;

  // 有効期限切れ
  if (days < 0) {
    return (
      <div className="mx-3 mt-3 rounded-2xl bg-slate-100 border border-slate-200 px-4 py-3 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-slate-200 flex items-center justify-center text-lg shrink-0">🎟</div>
        <div>
          <p className="text-xs font-bold text-slate-500">{VOUCHER.name}</p>
          <p className="text-xs text-slate-400 mt-0.5">利用期間が終了しました（{fmt(end)}まで）</p>
        </div>
      </div>
    );
  }

  // 残り7日以内 → 赤
  // 残り14日以内 → 橙
  // それ以外 → 緑
  const urgency = days <= 7 ? "red" : days <= 14 ? "amber" : "green";

  const styles = {
    red:   { wrap: "bg-red-50 border-red-200",    icon: "bg-red-100",    badge: "bg-red-500 text-white",          text: "text-red-700",  sub: "text-red-500" },
    amber: { wrap: "bg-amber-50 border-amber-200", icon: "bg-amber-100",  badge: "bg-amber-500 text-white",        text: "text-amber-800", sub: "text-amber-600" },
    green: { wrap: "bg-emerald-50 border-emerald-200", icon: "bg-emerald-100", badge: "bg-emerald-500 text-white", text: "text-emerald-800", sub: "text-emerald-600" },
  }[urgency];

  return (
    <div className={`mx-3 mt-3 rounded-2xl border px-4 py-3 flex items-center gap-3 ${styles.wrap}`}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 ${styles.icon}`}>
        🎟
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-xs font-bold ${styles.text}`}>{VOUCHER.name} 利用期間</p>
        <p className={`text-[11px] mt-0.5 ${styles.sub}`}>
          {fmt(start)} 〜 {fmt(end)}
        </p>
      </div>
      <div className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${styles.badge}`}>
        {days === 0 ? "本日まで" : `残り${days}日`}
      </div>
    </div>
  );
}

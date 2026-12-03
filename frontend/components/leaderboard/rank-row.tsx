"use client";

import { Avatar } from "@/components/avatar";
import { nameOf, type LbEntry } from "@/components/leaderboard/podium";
import { useT } from "@/lib/i18n";

/** One place in the ranking. Your own row is filled with the brand colour. */
export function RankRow({ row, you }: { row: LbEntry; you: boolean }) {
  const t = useT();
  return (
    <li className={`flex items-center gap-3 rounded-card px-3 py-2.5 transition ${you ? "bg-primary text-primary-foreground shadow-raised" : "bg-surface-secondary/60 hover:bg-surface-secondary"}`} aria-current={you ? "true" : undefined}>
      <span className={`flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full border-2 px-1.5 text-sm font-bold ${you ? "border-primary-foreground/70" : "border-border text-muted-foreground"}`}>{row.rank}</span>
      <Avatar user={row} size={44} />
      <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{nameOf(row)}{you && <span className="ml-1.5 text-xs font-bold opacity-90">({t("Bạn")})</span>}</span>
        <span className={`block text-xs ${you ? "opacity-80" : "text-muted-foreground"}`}>Lv.{row.level}</span></span>
      <span className="flex shrink-0 items-center gap-1 font-bold">{row.xp} <span aria-label="XP">🪙</span></span>
    </li>
  );
}

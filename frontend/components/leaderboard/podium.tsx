"use client";

import { Avatar } from "@/components/avatar";
import { useT } from "@/lib/i18n";

export interface LbEntry { rank: number; user_id: string; xp: number; level: number; username: string; full_name?: string; avatar_url: string }
export const nameOf = (r: Pick<LbEntry, "username" | "full_name">) => r.full_name?.trim() || r.username;

// Classes are written out in full so Tailwind can see them. Order = left, centre, right.
const SLOTS = [
  { place: 2, size: 64, ring: "ring-secondary", pill: "bg-secondary-soft text-secondary-text", badge: "border-secondary" },
  { place: 1, size: 84, ring: "ring-accent", pill: "bg-accent-soft text-accent-text", badge: "border-accent" },
  { place: 3, size: 64, ring: "ring-primary", pill: "bg-primary-soft text-primary-text", badge: "border-primary" },
] as const;

/** The top three: first place in the middle, raised and crowned. */
export function Podium({ rows, you }: { rows: LbEntry[]; you?: string }) {
  const t = useT();
  return (
    <div className="relative grid grid-cols-3 items-end gap-2 pb-2 pt-9" role="list" aria-label={t("Top 3")}>
      <span className="absolute left-[18%] top-6 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
      <span className="absolute right-[16%] top-10 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
      {SLOTS.map((slot) => {
        const r = rows.find((x) => x.rank === slot.place);
        const first = slot.place === 1;
        return (
          <div key={slot.place} role="listitem" className={`flex min-w-0 flex-col items-center ${first ? "-translate-y-2" : ""}`}>
            <div className="relative">
              {first && <span className="absolute -top-9 left-1/2 -translate-x-1/2 text-4xl drop-shadow" aria-hidden="true">👑</span>}
              <span className={`block rounded-full ring-4 ring-offset-2 ring-offset-surface ${slot.ring} ${r ? "" : "opacity-40"}`}>
                {r ? <Avatar user={r} size={slot.size} /> : <span style={{ width: slot.size, height: slot.size }} className="flex items-center justify-center rounded-full bg-surface-secondary text-xl text-muted-foreground">?</span>}
              </span>
              <span className={`absolute -bottom-1 -left-1 flex h-7 w-7 items-center justify-center rounded-full border-[3px] bg-surface text-xs font-bold ${slot.badge}`}>{slot.place}</span>
            </div>
            <span className={`mt-3 max-w-full truncate rounded-full px-3 py-0.5 text-xs font-bold ${slot.pill}`}>{r ? nameOf(r) : "—"}</span>
            {r && you === r.username && <span className="mt-0.5 text-[11px] font-bold text-primary-text">{t("Bạn")}</span>}
            <span className="mt-1 flex items-center gap-1 text-sm font-bold">{r ? r.xp : 0} <span aria-label="XP">🪙</span></span>
          </div>
        );
      })}
    </div>
  );
}

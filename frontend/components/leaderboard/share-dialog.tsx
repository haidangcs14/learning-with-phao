"use client";

import { useState } from "react";
import { Avatar } from "@/components/avatar";
import { FacebookIcon } from "@/components/auth/social";
import { Dialog } from "@/components/dialog";
import { nameOf } from "@/components/leaderboard/podium";
import { useT } from "@/lib/i18n";
import { useAuth } from "@/store/auth-store";

const DOTS = [["8%", "12%", "bg-accent"], ["88%", "10%", "bg-error"], ["14%", "70%", "bg-secondary"], ["90%", "64%", "bg-accent"], ["50%", "6%", "bg-error"], ["76%", "84%", "bg-secondary"]] as const;

/** A card to show off your rank, and the ways to share it. */
export function ShareDialog({ open, onClose, rank, xp }: { open: boolean; onClose: () => void; rank: number; xp: number }) {
  const t = useT();
  const user = useAuth((s) => s.user);
  const [copied, setCopied] = useState(false);
  if (!user) return null;
  const url = typeof window === "undefined" ? "" : window.location.origin;
  const text = t("Tôi đang xếp hạng #{rank} với {xp} XP trên Học cùng Phao! 🏆", { rank, xp });
  const popup = (href: string) => window.open(href, "_blank", "noopener,noreferrer,width=620,height=520");
  const canShare = typeof navigator !== "undefined" && "share" in navigator;
  const btn = "flex min-w-20 flex-col items-center gap-1.5 rounded-card p-2 text-xs font-semibold hover:bg-surface-secondary";
  const tile = "flex h-12 w-12 items-center justify-center rounded-btn border border-border bg-surface shadow-sm";
  async function copy() {
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  }
  return (
    <Dialog open={open} title={t("Chia sẻ thứ hạng")} onClose={onClose}>
      <div className="space-y-4">
        <div className="relative overflow-hidden rounded-card bg-gradient-to-br from-primary to-primary-hover p-5 text-center text-primary-foreground">
          {DOTS.map(([x, y, c], i) => <span key={i} className={`absolute h-2 w-2 rotate-12 rounded-sm ${c}`} style={{ left: x, top: y }} aria-hidden="true" />)}
          <p className="relative text-sm font-semibold opacity-90">{t("Chinh phục bảng xếp hạng")}</p>
          <p className="relative text-lg font-bold">{nameOf(user)}</p>
          <div className="relative mx-auto mt-3 w-fit rounded-full ring-4 ring-accent ring-offset-2 ring-offset-primary"><Avatar user={user} size={72} /></div>
          <div className="relative mx-auto mt-3 w-40 rounded-t-card bg-surface/90 py-3 text-foreground">
            <p className="text-4xl font-bold leading-none">#{rank}</p>
            <p className="mt-1 text-sm font-semibold">{xp} XP 🪙</p>
          </div>
          <p className="relative mt-3 text-xs font-bold tracking-wide opacity-90">Học cùng Phao</p>
        </div>
        <p className="text-center text-sm text-muted-foreground">{text}</p>
        <div className="flex flex-wrap justify-center gap-1">
          <button className={btn} onClick={() => popup(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`)}><span className={tile}><FacebookIcon /></span>Facebook</button>
          <button className={btn} onClick={() => popup(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`)}><span className={`${tile} text-lg font-bold`} aria-hidden="true">𝕏</span>X</button>
          <button className={btn} onClick={() => void copy()}><span className={tile} aria-hidden="true">{copied ? "✓" : "🔗"}</span>{copied ? t("Đã sao chép") : t("Sao chép")}</button>
          {canShare && <button className={btn} onClick={() => void navigator.share({ title: "Học cùng Phao", text, url }).catch(() => undefined)}><span className={tile} aria-hidden="true">⋯</span>{t("Khác")}</button>}
        </div>
      </div>
    </Dialog>
  );
}

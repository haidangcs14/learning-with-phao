"use client";

import { useState } from "react";
import { Podium, type LbEntry } from "@/components/leaderboard/podium";
import { RankRow } from "@/components/leaderboard/rank-row";
import { ShareDialog } from "@/components/leaderboard/share-dialog";
import { Button, Card, Empty, ErrorBox, Page, Spinner, Tabs } from "@/components/ui";
import { useGet } from "@/hooks/api";
import { useT } from "@/lib/i18n";
import { useAuth } from "@/store/auth-store";

const PERIODS = ["daily", "weekly", "monthly", "all"] as const;
const LABEL = { daily: "Hôm nay", weekly: "Tuần", monthly: "Tháng", all: "Mọi lúc" } as const;
interface Around { rank: number | null; xp: number; total_players: number; percentile: number | null; neighbors: LbEntry[] }

/** Podium and the neighbourhood of your own rank. Phones: one column. Wide screens: the podium on the left, the ranking on the right. */
export default function LeaderboardPage() {
  const t = useT();
  const me = useAuth((s) => s.user);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>("weekly");
  const [more, setMore] = useState(false);
  const [share, setShare] = useState(false);
  const board = useGet<LbEntry[]>(`/leaderboard?period=${period}&limit=50`);
  const mine = useGet<Around>(`/leaderboard/around?period=${period}`);
  const rows = board.data?.data ?? [];
  const a = mine.data?.data;
  const isMe = (r: LbEntry) => r.username === me?.username;

  // below the podium: the players around you (or the next places when you are on the podium)
  const near = a?.rank && a.rank > 3 ? a.neighbors.filter((n) => n.rank > 3) : rows.slice(3, 6);
  const gap = !more && near.length > 0 && (near[0]?.rank ?? 0) > 4;
  const list = more ? rows.slice(3) : near;

  const banner = !a || mine.isLoading ? null : a.rank === null ? t("Học và kiếm XP để có tên trên bảng xếp hạng nhé!")
    : a.percentile === null ? t("Bạn là người đầu tiên trên bảng xếp hạng!") : t("Bạn đang làm tốt hơn {n}% học viên khác", { n: a.percentile });
  return (
    <Page title={t("Bảng xếp hạng")}>
      <Tabs value={period} onChange={(p) => { setPeriod(p); setMore(false); }} options={PERIODS.map((p) => [p, t(LABEL[p])] as const)} />
      {board.isLoading ? <Spinner /> : board.error ? <ErrorBox error={board.error} /> : rows.length === 0 ? <Empty>{t("Chưa có ai trên bảng xếp hạng.")}</Empty> : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <div className="space-y-4 lg:sticky lg:top-24">
            {banner && <p className="rounded-card bg-accent-soft px-4 py-3 text-center text-sm font-bold text-accent-text" role="status">{banner}</p>}
            <Card className="px-3 pb-3 pt-2 sm:px-5"><Podium rows={rows} you={me?.username} /></Card>
          </div>

          <Card className="space-y-3 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold">{more ? t("Bảng xếp hạng") : a?.rank && a.rank > 3 ? t("Xung quanh bạn") : t("Các hạng tiếp theo")}</h2>
              {a?.rank != null && <span className="text-xs font-semibold text-muted-foreground">{t("Hạng của bạn: #{rank} / {total}", { rank: a.rank, total: a.total_players })}</span>}
            </div>
            {list.length === 0 ? <p className="py-4 text-center text-sm text-muted-foreground">{t("Chưa có thêm người chơi nào.")}</p> : (
              <ol className="space-y-2">
                {gap && <li aria-hidden="true" className="rounded-btn bg-surface-secondary py-0.5 text-center text-lg leading-none tracking-widest text-muted-foreground">•••</li>}
                {list.map((r) => <RankRow key={r.user_id} row={r} you={isMe(r)} />)}
              </ol>
            )}
            <div className="flex gap-2 pt-1">
              {a?.rank != null && <button onClick={() => setShare(true)} aria-label={t("Chia sẻ thứ hạng")} title={t("Chia sẻ thứ hạng")} className="flex h-11 w-16 shrink-0 items-center justify-center rounded-btn bg-surface-secondary text-primary-text hover:bg-primary-soft">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4" /><path d="M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg></button>}
              {rows.length > 3 && <Button variant="ghost" className="h-11 flex-1 border-2 border-primary/60 text-primary-text" onClick={() => setMore(!more)} aria-expanded={more}>{more ? t("Thu gọn") : t("Xem thêm")}</Button>}
            </div>
          </Card>
        </div>
      )}
      {a?.rank != null && <ShareDialog open={share} onClose={() => setShare(false)} rank={a.rank} xp={a.xp} />}
    </Page>
  );
}

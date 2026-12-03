from datetime import timedelta

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.common.mongo import to_oid, utcnow
from app.modules.notifications.emit import emit


LEVEL_XP = 100


def level_of(total_xp: int) -> int:
    """100 XP = 1 level; everyone starts at level 1."""
    return total_xp // LEVEL_XP + 1


def period_start(period: str):
    now = utcnow()
    day = now.replace(hour=0, minute=0, second=0, microsecond=0)
    if period == "daily":
        return day
    if period == "weekly":
        return day - timedelta(days=day.weekday())
    if period == "monthly":
        return day.replace(day=1)
    return None  # all time


class XpService:
    """The ONLY place XP is created. Clients never send XP amounts."""

    def __init__(self, db: AsyncIOMotorDatabase):
        self.db, self.col = db, db["xp_events"]

    async def award(self, user_id: str, source: str, amount: int, *, daily_cap: int | None = None) -> int:
        if amount <= 0:
            return 0
        if daily_cap is not None:
            used = 0
            async for d in self.col.aggregate([
                {"$match": {"user_id": user_id, "source": source, "created_at": {"$gte": period_start("daily")}}},
                {"$group": {"_id": None, "t": {"$sum": "$amount"}}},
            ]):
                used = d["t"]
            amount = min(amount, max(0, daily_cap - used))
            if amount == 0:
                return 0
        await self.col.insert_one(
            {"user_id": user_id, "source": source, "amount": amount, "created_at": utcnow()}
        )
        total = await self.total(user_id, "all")
        if level_of(total) > level_of(total - amount):  # this award crossed a level boundary
            await emit(self.db, user_id, "level_up", {"level": level_of(total)}, "/dashboard")
        return amount

    async def board(self, period: str, limit: int) -> list[dict]:
        start = period_start(period)
        match = {"created_at": {"$gte": start}} if start else {}
        rows = [r async for r in self.col.aggregate([
            {"$match": match},
            {"$group": {"_id": "$user_id", "xp": {"$sum": "$amount"}}},
            {"$sort": {"xp": -1, "_id": 1}}, {"$limit": limit + 20},  # equal XP: by user id (stable ranks); a few extra rows because admins are removed below
        ])]
        admins = await self._admin_ids()
        rows = [r for r in rows if r["_id"] not in admins][:limit]  # admins don't play: not ranked
        return await self._decorate([{**r, "rank": i + 1} for i, r in enumerate(rows)])

    async def _admin_ids(self) -> set[str]:
        return {str(u["_id"]) async for u in self.db["users"].find({"role": "admin"}, {"_id": 1})}

    async def _decorate(self, ranked: list[dict]) -> list[dict]:
        """[{rank, _id, xp}] -> rows with name, avatar and level."""
        oids = [o for o in (to_oid(r["_id"]) for r in ranked) if o]
        users = {str(u["_id"]): u async for u in self.db["users"].find(
            {"_id": {"$in": oids}}, {"username": 1, "full_name": 1, "avatar_url": 1})}
        totals = {r["_id"]: r["xp"] async for r in self.col.aggregate([
            {"$match": {"user_id": {"$in": [r["_id"] for r in ranked]}}},
            {"$group": {"_id": "$user_id", "xp": {"$sum": "$amount"}}}])}
        return [{"rank": r["rank"], "user_id": r["_id"], "xp": r["xp"], "level": level_of(totals.get(r["_id"], r["xp"])),
                 "username": users.get(r["_id"], {}).get("username", "unknown"),
                 "full_name": users.get(r["_id"], {}).get("full_name", ""),
                 "avatar_url": users.get(r["_id"], {}).get("avatar_url", "")} for r in ranked]

    async def around(self, user_id: str, period: str) -> dict:
        """Where the player stands: rank, the share of other players they are ahead of, and the players right above and below."""
        start = period_start(period)
        everyone = [r async for r in self.col.aggregate([
            {"$match": {"created_at": {"$gte": start}} if start else {}},
            {"$group": {"_id": "$user_id", "xp": {"$sum": "$amount"}}},
            {"$sort": {"xp": -1, "_id": 1}}])]  # same order as board()
        admins = await self._admin_ids()
        rows = [r for r in everyone if r["_id"] not in admins]
        mine = next((i for i, r in enumerate(rows) if r["_id"] == user_id), None)
        if mine is None:  # no XP in this period yet
            return {"rank": None, "xp": 0, "total_players": len(rows), "percentile": None, "neighbors": []}
        behind = sum(1 for r in rows if r["xp"] < rows[mine]["xp"])
        first = max(0, min(mine - 1, len(rows) - 3))  # three rows: the one above me, me, the one below (at the edges the window shifts)
        window = [{**r, "rank": first + j + 1} for j, r in enumerate(rows[first:first + 3])]
        return {"rank": mine + 1, "xp": rows[mine]["xp"], "total_players": len(rows), "neighbors": await self._decorate(window),
                "percentile": round(behind / (len(rows) - 1) * 100) if len(rows) > 1 else None}

    async def summary(self, user_id: str) -> dict:
        by_source = {r["_id"]: r["xp"] async for r in self.col.aggregate([
            {"$match": {"user_id": user_id}},
            {"$group": {"_id": "$source", "xp": {"$sum": "$amount"}}},
        ])}
        total = sum(by_source.values())
        return {"total_xp": total, "by_source": by_source, "level": level_of(total),
                "xp_into_level": total % LEVEL_XP, "xp_for_next": LEVEL_XP, "rank": await self.rank_all_time(total)}

    async def rank_all_time(self, total: int) -> int | None:
        """1 + the number of players with more XP; None while the player has no XP yet."""
        if total <= 0:
            return None
        async for r in self.col.aggregate([{"$group": {"_id": "$user_id", "xp": {"$sum": "$amount"}}}, {"$match": {"xp": {"$gt": total}}}, {"$count": "n"}]):
            return r["n"] + 1
        return 1

    async def total(self, user_id: str, period: str) -> int:
        start = period_start(period)
        match = {"user_id": user_id, **({"created_at": {"$gte": start}} if start else {})}
        async for d in self.col.aggregate([{"$match": match}, {"$group": {"_id": None, "t": {"$sum": "$amount"}}}]):
            return d["t"]
        return 0

    async def totals(self, user_id: str) -> dict:
        return {p: await self.total(user_id, p) for p in ("daily", "weekly", "monthly", "all")}

from datetime import timedelta

from app.common.mongo import utcnow
from tests.conftest import signup


async def uid(db, email):
    return str((await db["users"].find_one({"email": email}))["_id"])


async def xp(db, email, amount, days_ago=0):
    await db["xp_events"].insert_one({"user_id": await uid(db, email), "source": "quiz", "amount": amount, "created_at": utcnow() - timedelta(days=days_ago)})


async def five(api, db):
    hs = {}
    for name, amount in (("a", 50), ("b", 40), ("c", 30), ("d", 20), ("e", 10)):
        hs[name] = await signup(api, f"{name}@x.com", f"user_{name}")
        await xp(db, f"{name}@x.com", amount)
    return hs


async def around(api, h, period="all"):
    return (await api.get(f"/api/v1/leaderboard/around?period={period}", headers=h)).json()["data"]


async def test_rank_neighbours_and_percentile(api, db):
    hs = await five(api, db)
    mid = await around(api, hs["c"])
    assert (mid["rank"], mid["xp"], mid["total_players"], mid["percentile"]) == (3, 30, 5, 50)          # ahead of d and e = 2 of the other 4
    assert [(n["rank"], n["username"]) for n in mid["neighbors"]] == [(2, "user_b"), (3, "user_c"), (4, "user_d")]
    top = await around(api, hs["a"])
    assert top["rank"] == 1 and top["percentile"] == 100 and [n["rank"] for n in top["neighbors"]] == [1, 2, 3]   # the window shifts at the edges
    last = await around(api, hs["e"])
    assert last["rank"] == 5 and last["percentile"] == 0 and [n["rank"] for n in last["neighbors"]] == [3, 4, 5]
    assert {"xp", "level", "avatar_url", "full_name", "user_id"} <= set(mid["neighbors"][0])


async def test_ranks_agree_with_the_leaderboard_and_ties_are_stable(api, db):
    hs = await five(api, db)
    h6 = await signup(api, "f@x.com", "user_f")
    await xp(db, "f@x.com", 30)                                                                         # ties with c
    board = (await api.get("/api/v1/leaderboard?period=all&limit=10")).json()["data"]
    assert [r["rank"] for r in board] == [1, 2, 3, 4, 5, 6]
    for name, h in (("c", hs["c"]), ("f", h6)):
        me = await around(api, h)
        assert board[me["rank"] - 1]["username"] == f"user_{name}"                                      # same position in both views
    again = (await api.get("/api/v1/leaderboard?period=all&limit=10")).json()["data"]
    assert [r["user_id"] for r in again] == [r["user_id"] for r in board]


async def test_admins_are_not_players_and_players_without_xp_have_no_rank(api, db):
    hs = await five(api, db)
    hx = await signup(api, "x@x.com", "boss")
    await db["users"].update_one({"email": "x@x.com"}, {"$set": {"role": "admin"}})
    await xp(db, "x@x.com", 999)
    hn = await signup(api, "n@x.com", "newbie")
    assert (await around(api, hs["a"]))["total_players"] == 5 and (await around(api, hs["a"]))["rank"] == 1
    nobody = await around(api, hn)
    assert nobody == {"rank": None, "xp": 0, "total_players": 5, "percentile": None, "neighbors": []}
    assert (await around(api, hx))["rank"] is None


async def test_the_period_decides_who_is_ahead(api, db):
    ha, hb = await signup(api, "a@x.com", "user_a"), await signup(api, "b@x.com", "user_b")
    await xp(db, "a@x.com", 500, days_ago=40)                                                           # old XP counts for "all" only
    await xp(db, "b@x.com", 20)
    assert (await around(api, ha, "all"))["rank"] == 1 and (await around(api, ha, "weekly"))["rank"] is None
    assert (await around(api, hb, "weekly"))["rank"] == 1 and (await around(api, hb, "all"))["rank"] == 2
    assert (await api.get("/api/v1/leaderboard/around")).status_code == 401
    assert (await api.get("/api/v1/leaderboard/around?period=year", headers=ha)).status_code == 422

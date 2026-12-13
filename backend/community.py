"""Booth-wide visit counters (shared by all visitors, unlike the private per-visitor databases in db.py).

Only anonymous totals are stored: how many links/messages/files were checked and how many quiz rounds
were completed today. Nothing about any person is kept.
"""
import sqlite3
import threading
import time

import config

PATH = config.BASE_DIR / "data" / "community.db"
_lock = threading.Lock()
COUNTER_KINDS = ("url", "phishing", "file", "quiz")


def _conn():
    PATH.parent.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(PATH, timeout=5)
    c.row_factory = sqlite3.Row
    c.execute("CREATE TABLE IF NOT EXISTS counters (day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, kind))")
    return c


def today(ts=None):
    return time.strftime("%Y-%m-%d", time.localtime(ts or time.time()))


def bump(kind):
    if kind not in COUNTER_KINDS:
        return
    try:
        with _lock, _conn() as c:
            c.execute("INSERT INTO counters(day, kind, n) VALUES(?,?,1) ON CONFLICT(day, kind) DO UPDATE SET n = n + 1", (today(), kind))
    except sqlite3.Error:
        pass            # counters must never break a scan


def stats():
    res = {k: 0 for k in COUNTER_KINDS}
    with _lock, _conn() as c:
        for r in c.execute("SELECT kind, n FROM counters WHERE day=?", (today(),)):
            res[r["kind"]] = r["n"]
    return res

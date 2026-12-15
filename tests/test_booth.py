import re
import tempfile
import unittest
from pathlib import Path

from backend import community, quiz


class BoothTests(unittest.TestCase):
    def setUp(self):
        self._old = community.PATH
        community.PATH = Path(tempfile.mkdtemp()) / "community.db"
        import app as cyro
        self.c = cyro.app.test_client()
        page = self.c.get("/quiz").get_data(as_text=True)
        self.h = {"X-CSRF-Token": re.search(r'name="csrf-token" content="([^"]+)"', page).group(1)}

    def tearDown(self):
        community.PATH = self._old

    def start(self):
        qs = self.c.get("/api/quiz").get_json()["questions"]
        with self.c.session_transaction() as s:
            rnd = s["quiz_round"]
        return qs, rnd

    def right(self, rnd, qid):
        return quiz.check(qid, None, rnd)["correct"]

    def post(self, path, **body):
        return self.c.post(path, json=body, headers=self.h)

    def test_round_served_is_random_and_has_no_answers(self):
        qs, _ = self.start()
        self.assertEqual(len(qs), 12)
        self.assertNotIn("correct", str(qs[0]))
        again, _ = self.start()
        self.assertNotEqual([q["id"] for q in qs], [q["id"] for q in again])

    def test_check_requires_a_round(self):
        fresh = self.c.post("/api/quiz/check", json={"id": "p1", "pick": 0}, headers=self.h)
        self.assertEqual(fresh.get_json()["error"], "no_round")

    def test_question_outside_the_round_is_refused(self):
        qs, _ = self.start()
        outside = next(q[0] for q in quiz.Q if q[0] not in {x["id"] for x in qs})
        self.assertEqual(self.post("/api/quiz/check", id=outside, pick=0).status_code, 400)

    def test_first_answer_is_final(self):
        qs, rnd = self.start()
        qid = qs[0]["id"]
        good = self.right(rnd, qid)
        self.post("/api/quiz/check", id=qid, pick=(good + 1) % 3)
        again = self.post("/api/quiz/check", id=qid, pick=good).get_json()["result"]
        self.assertFalse(again["ok"])

    def test_cannot_forge_score_through_submit(self):
        qs, rnd = self.start()
        for q in qs:
            self.post("/api/quiz/check", id=q["id"], pick=None)
        forged = {q["id"]: self.right(rnd, q["id"]) for q in qs}
        res = self.post("/api/quiz/submit", answers=forged).get_json()["result"]
        self.assertEqual(res["score"], 0)

    def test_full_game_scores_and_cannot_be_resubmitted(self):
        qs, rnd = self.start()
        for q in qs:
            r = self.post("/api/quiz/check", id=q["id"], pick=self.right(rnd, q["id"])).get_json()["result"]
            self.assertTrue(r["ok"])
        res = self.post("/api/quiz/submit", answers={}).get_json()["result"]
        self.assertEqual((res["score"], res["total"]), (12, 12))
        self.assertEqual(self.post("/api/quiz/submit", answers={}).get_json()["error"], "no_round")

    def test_counters(self):
        community.bump("url")
        community.bump("url")
        community.bump("quiz")
        self.assertEqual((community.stats()["url"], community.stats()["quiz"]), (2, 1))
        self.assertEqual(self.c.get("/api/visits").get_json()["stats"]["url"], 2)

    def test_feedback_counts_once_per_question_and_rejects_junk(self):
        self.assertTrue(self.post("/api/feedback", kind="learned", answer="yes").get_json()["ok"])
        self.assertTrue(self.post("/api/feedback", kind="learned", answer="no").get_json().get("already"))
        self.assertEqual(self.post("/api/feedback", kind="habit", answer="bogus").status_code, 400)
        self.assertEqual(self.post("/api/feedback", kind="other", answer="yes").status_code, 400)
        fb = self.c.get("/api/visits").get_json()["feedback"]
        self.assertEqual((fb["learned"]["yes"], fb["learned"]["no"], fb["n"], fb["learned_pct"]), (1, 0, 1, 100))

    def test_learned_percentage_counts_yes_and_a_little(self):
        for a in ("yes", "some", "no", "no"):
            community.add_feedback("learned", a)
        self.assertEqual(community.feedback_summary()["learned_pct"], 50)


class SharePreviewTests(unittest.TestCase):
    def test_preview_tags_icons_and_manifest(self):
        import app as cyro
        c = cyro.app.test_client()
        html = c.get("/").get_data(as_text=True)
        for tag in ('property="og:image"', 'property="og:title"', 'name="twitter:card"', 'rel="manifest"', 'rel="apple-touch-icon"'):
            self.assertIn(tag, html)
        m = c.get("/manifest.webmanifest")
        self.assertEqual((m.status_code, m.mimetype), (200, "application/manifest+json"))
        for icon in m.get_json()["icons"]:
            self.assertEqual(c.get(icon["src"]).status_code, 200)
        self.assertEqual(c.get("/static/img/og.jpg").status_code, 200)


class SpeedTests(unittest.TestCase):
    def setUp(self):
        import app as cyro
        self.c = cyro.app.test_client()

    def test_text_is_gzipped_and_smaller(self):
        plain = self.c.get("/static/css/main.css")
        packed = self.c.get("/static/css/main.css", headers={"Accept-Encoding": "gzip"})
        self.assertEqual(packed.headers.get("Content-Encoding"), "gzip")
        self.assertLess(len(packed.data), len(plain.data) / 2)
        import gzip
        self.assertEqual(gzip.decompress(packed.data), plain.data)

    def test_no_gzip_without_support(self):
        self.assertIsNone(self.c.get("/static/css/main.css").headers.get("Content-Encoding"))

    def test_versioned_static_is_cached_long(self):
        r = self.c.get("/static/css/main.css?v=1")
        self.assertIn("immutable", r.headers["Cache-Control"])
        self.assertEqual(self.c.get("/api/visits").headers["Cache-Control"], "no-store")



class LeaderboardRemovedTests(unittest.TestCase):
    def test_board_is_gone(self):
        import app as cyro
        c = cyro.app.test_client()
        for path in ("/board", "/api/board", "/api/board/options"):
            self.assertEqual(c.get(path).status_code, 404, path)
        self.assertNotIn("/board", c.get("/").get_data(as_text=True))


class RemovedFeaturesTests(unittest.TestCase):
    def test_no_qr_kiosk_or_teach_leftovers(self):
        import app as cyro
        c = cyro.app.test_client()
        self.assertEqual(c.get("/qr.svg").status_code, 404)
        home = c.get("/").get_data(as_text=True)
        for word in ("kiosk", "qr.svg", "booth-url", "teach"):
            self.assertNotIn(word, home)
        self.assertEqual(c.get("/static/js/kiosk.js").status_code, 404)


if __name__ == "__main__":
    unittest.main()

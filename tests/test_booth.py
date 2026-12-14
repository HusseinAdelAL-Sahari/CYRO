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

    def test_first_answer_is_final(self):
        self.c.get("/api/quiz")
        q = quiz.Q[0]
        wrong = (q[6] + 1) % 3
        self.c.post("/api/quiz/check", json={"id": q[0], "pick": wrong}, headers=self.h)
        again = self.c.post("/api/quiz/check", json={"id": q[0], "pick": q[6]}, headers=self.h).get_json()["result"]
        self.assertFalse(again["ok"])

    def test_cannot_forge_score_through_submit(self):
        self.c.get("/api/quiz")
        for q in quiz.Q:
            self.c.post("/api/quiz/check", json={"id": q[0], "pick": None}, headers=self.h)
        res = self.c.post("/api/quiz/submit", json={"answers": {q[0]: q[6] for q in quiz.Q}}, headers=self.h).get_json()["result"]
        self.assertEqual(res["score"], 0)

    def test_counters(self):
        community.bump("url")
        community.bump("url")
        community.bump("quiz")
        self.assertEqual((community.stats()["url"], community.stats()["quiz"]), (2, 1))
        self.assertEqual(self.c.get("/api/visits").get_json()["stats"]["url"], 2)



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

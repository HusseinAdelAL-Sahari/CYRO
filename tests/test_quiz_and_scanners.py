import unittest

from backend import quiz
from backend.scanners import url_scanner


class QuizGameTests(unittest.TestCase):
    def test_check_correct_and_wrong(self):
        q = quiz.Q[0]
        self.assertTrue(quiz.check(q[0], q[6])["ok"])
        self.assertFalse(quiz.check(q[0], (q[6] + 1) % 3)["ok"])

    def test_timeout_is_not_correct(self):
        r = quiz.check(quiz.Q[0][0], None)
        self.assertIsNotNone(r)
        self.assertFalse(r["ok"])

    def test_invalid_input_rejected(self):
        self.assertIsNone(quiz.check("nope", 0))
        self.assertIsNone(quiz.check(quiz.Q[0][0], 99))
        self.assertIsNone(quiz.check(quiz.Q[0][0], True))

    def test_bank_is_large_and_balanced(self):
        self.assertGreaterEqual(len(quiz.Q), 30)
        self.assertEqual(len({q[0] for q in quiz.Q}), len(quiz.Q))
        for cat in quiz.CATS:
            self.assertGreaterEqual(len([q for q in quiz.Q if q[1] == cat]), 6)
        for q in quiz.Q:
            self.assertEqual((len(q[4]), len(q[5])), (3, 3))
            self.assertTrue(0 <= q[6] < 3)

    def test_round_has_twelve_unique_questions_covering_every_topic(self):
        for _ in range(60):
            rnd = quiz.new_round()
            ids = [i for i, _ in rnd]
            self.assertEqual(len(ids), 12)
            self.assertEqual(len(set(ids)), 12)
            cats = [quiz._BY_ID[i][1] for i in ids]
            for cat in quiz.CATS:
                self.assertGreaterEqual(cats.count(cat), 2)

    def test_shuffled_options_still_grade_correctly(self):
        for _ in range(60):
            rnd = quiz.new_round()
            shown = quiz.public(rnd)
            for (qid, perm), item in zip(rnd, shown):
                q = quiz._BY_ID[qid]
                at = quiz.check(qid, perm.index(q[6]), rnd)
                self.assertTrue(at["ok"])
                self.assertEqual(item["options"]["ar"][at["correct"]], q[4][q[6]])
                self.assertEqual(item["options"]["en"][at["correct"]], q[5][q[6]])
            perfect = {qid: perm.index(quiz._BY_ID[qid][6]) for qid, perm in rnd}
            self.assertEqual(quiz.score(perfect, rnd)["score"], 12)
            self.assertEqual(quiz.score({}, rnd)["score"], 0)

    def test_rounds_differ(self):
        self.assertNotEqual({tuple(i for i, _ in quiz.new_round()) for _ in range(12)}.__len__(), 1)


class UrlScannerRegressionTests(unittest.TestCase):
    def scan(self, u):
        return url_scanner.analyze(u, network=False)

    def test_official_domains_not_flagged_as_brand_abuse(self):
        for u in ("https://s3.amazonaws.com/x", "https://www.googleapis.com/auth"):
            self.assertNotIn("brand_abuse", [f["code"] for f in self.scan(u)["findings"]])

    def test_lookalike_still_flagged(self):
        r = self.scan("https://paypal.com.account-verify.xyz/login")
        self.assertEqual(r["verdict"], "dangerous")
        self.assertIn("brand_abuse", [f["code"] for f in r["findings"]])



class PagesTests(unittest.TestCase):
    def test_home_and_dashboard_routes(self):
        import app as cyro
        c = cyro.app.test_client()
        for path in ("/", "/dashboard", "/quiz", "/url-scanner"):
            self.assertEqual(c.get(path).status_code, 200, path)


if __name__ == "__main__":
    unittest.main()

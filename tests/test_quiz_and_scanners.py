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

    def test_twelve_questions(self):
        self.assertEqual(len(quiz.Q), 12)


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

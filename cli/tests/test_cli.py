import io, json, unittest
from contextlib import redirect_stdout
from nova.cli import main, parse_ss


class CliTest(unittest.TestCase):
    def run_cli(self, *argv):
        buf = io.StringIO()
        with redirect_stdout(buf):
            code = main(list(argv))
        return code, buf.getvalue()

    def test_version(self):
        code, out = self.run_cli("version")
        self.assertEqual(code, 0)
        self.assertIn("Fluxa Tritama Indonesia", out)

    def test_doctor_json(self):
        code, out = self.run_cli("doctor", "--json")
        self.assertEqual(code, 0)
        self.assertTrue(any(t["tool"] == "python3" and t["installed"] for t in json.loads(out)))

    def test_info_json(self):
        _, out = self.run_cli("info", "--json")
        self.assertIn("kernel", json.loads(out))

    def test_update_dry_run_needs_root(self):
        code, _ = self.run_cli("update", "--dry-run")
        self.assertIn(code, (0, 1))

    def test_parse_ss(self):
        rows = parse_ss("tcp LISTEN 0 128 0.0.0.0:22 0.0.0.0:*\nudp UNCONN 0 0 [::]:53 [::]:*\n")
        self.assertEqual(rows[0]["port"], "22")
        self.assertEqual(rows[1]["address"], "[::]")

    def test_net_check_unresolvable(self):
        code, out = self.run_cli("net", "check", "nama-tidak-ada.invalid:443")
        self.assertEqual(code, 1)
        self.assertIn("FAIL", out)

    def test_no_color_when_not_tty(self):
        _, out = self.run_cli("banner", "--static")
        self.assertNotIn("\033[", out)
        self.assertIn("Fluxa Tritama Indonesia", out)

    def test_force_color(self):
        import os
        os.environ["FORCE_COLOR"] = "1"
        try:
            _, out = self.run_cli("banner", "--static")
        finally:
            del os.environ["FORCE_COLOR"]
        self.assertIn("\033[1;38;2;", out)


if __name__ == "__main__":
    unittest.main()

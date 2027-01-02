#!/usr/bin/env python3
"""End-to-end publishing pipeline tests, including negative gate cases."""
from __future__ import annotations

import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "publishing"
RELEASE = ROOT / "release" / "v0.19.4"
sys.path.insert(0, str(PUB))

import compile_desk  # noqa: E402
from gates import run_gates  # noqa: E402
from PIL import Image  # noqa: E402


def rehash_publishing(site: Path) -> None:
    man_path = site / "publishing-manifest.json"
    files = {}
    for path in sorted(site.rglob("*")):
        if path.is_file() and path.name != "publishing-manifest.json":
            files[path.relative_to(site).as_posix()] = hashlib.sha256(path.read_bytes()).hexdigest()
    payload = json.loads(man_path.read_text()) if man_path.exists() else {"files": {}}
    payload["files"] = files
    man_path.write_text(json.dumps(payload, indent=1, sort_keys=True) + "\n")


class PipelineBuild(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp(prefix="site43-"))
        cls.out = cls.tmp / "site"
        cls.work = cls.tmp / "work"
        proc = subprocess.run(
            [
                sys.executable,
                str(PUB / "build.py"),
                "--release",
                str(RELEASE),
                "--out",
                str(cls.out),
                "--work",
                str(cls.work),
                "--force-fixture",
            ],
            capture_output=True,
            text=True,
        )
        cls.build_stdout = proc.stdout + proc.stderr
        cls.build_code = proc.returncode

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp, ignore_errors=True)

    def test_pipeline_exit_zero(self):
        self.assertEqual(self.build_code, 0, self.build_stdout)

    def test_fixture_banner_present(self):
        text = (self.out / "index.html").read_text(encoding="utf-8")
        self.assertIn("FIXTURE", text)
        self.assertTrue((self.out / "FIXTURE.txt").is_file())

    def test_every_state_and_race_has_a_page(self):
        states = json.loads((RELEASE / "states.json").read_text())["rows"]
        races = json.loads((RELEASE / "races.json").read_text())["rows"]
        for row in states:
            self.assertTrue((self.out / "state" / row["code"] / "index.html").is_file(), row["code"])
        for row in races:
            if row["office"] == "senate":
                self.assertTrue((self.out / "senate" / row["state"] / "index.html").is_file())
            elif row["office"] == "governor":
                padded = self.out / "governor" / f"{row['state']}-{row['year']}" / "index.html"
                plain = self.out / "governor" / row["state"] / "index.html"
                self.assertTrue(padded.is_file() or plain.is_file(), row["state"])
            elif row["office"] == "house":
                dist = row["district"]
                padded = dist
                if not dist.endswith("-AL"):
                    st, d = dist.split("-", 1)
                    if d.isdigit():
                        padded = f"{st}-{int(d):02d}"
                self.assertTrue(
                    (self.out / "house" / dist / "index.html").is_file()
                    or (self.out / "house" / padded / "index.html").is_file(),
                    dist,
                )

    def test_share_images_are_1200x630(self):
        og = self.out / "og"
        self.assertTrue((og / "home.png").is_file())
        self.assertTrue((og / "state-PA.png").is_file())
        self.assertTrue((og / "senate-GA.png").is_file())
        self.assertTrue((og / "house-PA-7.png").is_file() or (og / "house-PA-07.png").is_file())
        for path in og.glob("*.png"):
            with Image.open(path) as img:
                self.assertEqual(img.size, (1200, 630), path.name)

    def test_og_meta_on_race_page(self):
        text = (self.out / "senate" / "GA" / "index.html").read_text(encoding="utf-8")
        self.assertIn('property="og:image"', text)
        self.assertIn("/og/senate-GA.png", text)
        self.assertIn("/2028-election-model-site/", text)

    def test_seo_files(self):
        self.assertTrue((self.out / "sitemap.xml").is_file())
        self.assertTrue((self.out / "robots.txt").is_file())
        self.assertTrue((self.out / "404.html").is_file())
        robots = (self.out / "robots.txt").read_text()
        self.assertIn("sitemap.xml", robots)
        sitemap = (self.out / "sitemap.xml").read_text()
        self.assertIn("/2028-election-model-site/", sitemap)
        self.assertIn("/state/PA/", sitemap)

    def test_historical_brier_kept(self):
        ml = json.loads((self.out / "data" / "desk" / "market_links.json").read_text())
        self.assertEqual(ml["historical_2026_scorecard"]["brier_market"], 0.1117)
        home = (self.out / "index.html").read_text()
        self.assertIn("0.1117", home)

    def test_desk_rebuild_is_deterministic(self):
        a = self.tmp / "desk-a"
        b = self.tmp / "desk-b"
        compile_desk.build(RELEASE, a)
        compile_desk.build(RELEASE, b)
        self.assertEqual(
            (a / "desk-json" / "manifest.json").read_bytes(),
            (b / "desk-json" / "manifest.json").read_bytes(),
        )

    def test_gates_pass_on_clean_output(self):
        res = run_gates.run(
            self.out,
            db_path=self.work / "desk" / "desk.db",
            release=RELEASE,
        )
        for name, viol in res.items():
            self.assertEqual(viol, [], name)

    def test_redirect_map_covers_site42_hashes(self):
        mapping = json.loads((self.out / "assets" / "redirects.json").read_text())
        hashes = mapping["hashes"]
        for key in (
            "home",
            "state-pa",
            "senate-ga",
            "gov-ky",
            "house-pa-7",
            "house-pa-07",
            "election-night",
            "why-it-moved",
            "changelog",
            "map",
        ):
            self.assertIn(key, hashes, key)
        self.assertEqual(hashes["state-pa"], "state/PA/")
        self.assertIn(hashes["house-pa-7"], ("house/PA-7/", "house/PA-07/"))
        self.assertIn(hashes["gov-ky"], ("governor/KY/", "governor/KY-2027/"))
        self.assertTrue((self.out / hashes["house-pa-7"] / "index.html").is_file())
        self.assertTrue((self.out / hashes["gov-ky"] / "index.html").is_file())
        self.assertTrue((self.out / hashes["election-night"] / "index.html").is_file())
        self.assertTrue((self.out / hashes["map"] / "index.html").is_file())
        self.assertEqual(hashes["polls"], "polls/")
        self.assertEqual(hashes["candidate-harris"], "")
        self.assertEqual(hashes["gov-kentucky"], hashes["gov-ky"])
        self.assertEqual(hashes["senate-minnesota"], hashes["senate-mn"])
        self.assertEqual(hashes["senate-minnesota (special, nov 2027)"], hashes["senate-mn"])

    def test_no_private_model_code_in_output(self):
        for path in self.out.rglob("*"):
            if path.suffix == ".py":
                self.fail(f"python file in public output: {path}")
            if path.suffix in {".html", ".js", ".json", ".txt"}:
                text = path.read_text(encoding="utf-8", errors="replace")
                self.assertNotIn("engine/release.py", text)
                self.assertNotIn("claude.ai/artifact/", text)


@unittest.skipUnless((ROOT / "newsite" / "build.py").is_file(), "newsite/build.py not present")
class RealNewsiteBuild(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp(prefix="site43-real-"))
        cls.out = cls.tmp / "site"
        cls.work = cls.tmp / "work"
        proc = subprocess.run(
            [
                sys.executable,
                str(PUB / "build.py"),
                "--release",
                str(RELEASE),
                "--out",
                str(cls.out),
                "--work",
                str(cls.work),
            ],
            capture_output=True,
            text=True,
        )
        cls.build_stdout = proc.stdout + proc.stderr
        cls.build_code = proc.returncode

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp, ignore_errors=True)

    def test_real_pipeline_writes_the_site(self):
        self.assertTrue((self.out / "index.html").is_file(), self.build_stdout)
        self.assertTrue((self.out / "night" / "index.html").is_file(), self.build_stdout)

    def test_real_pipeline_exit_zero_and_gates_pass(self):
        self.assertEqual(self.build_code, 0, self.build_stdout)
        res = run_gates.run(self.out, db_path=self.work / "desk" / "desk.db", release=RELEASE)
        for name, viol in res.items():
            self.assertEqual(viol, [], name)
        night = (self.out / "night" / "index.html").read_text(encoding="utf-8")
        single = (self.out / "single.html").read_text(encoding="utf-8")
        for text in (night, single):
            self.assertNotIn("Blended forecast", text)
            self.assertIn("function vBlendStrip(){return ''}", text)
            self.assertNotIn(".askcard", text)
            self.assertNotIn("Ask the model", text)

    def test_real_routes_and_redirects(self):
        self.assertTrue((self.out / "night" / "index.html").is_file())
        self.assertTrue((self.out / "forecast" / "index.html").is_file())
        self.assertTrue((self.out / "moved" / "index.html").is_file())
        self.assertTrue((self.out / "notes" / "index.html").is_file())
        self.assertTrue((self.out / "governor" / "KY" / "index.html").is_file())
        self.assertTrue((self.out / "house" / "PA-7" / "index.html").is_file())
        mapping = json.loads((self.out / "assets" / "redirects.json").read_text())
        hashes = mapping["hashes"]
        self.assertEqual(hashes["election-night"], "night/")
        self.assertEqual(hashes["map"], "forecast/")
        self.assertEqual(hashes["why-it-moved"], "moved/")
        self.assertEqual(hashes["gov-ky"], "governor/KY/")
        self.assertEqual(hashes["house-pa-7"], "house/PA-7/")
        self.assertEqual(hashes["polls"], "#polls")
        self.assertEqual(hashes["candidate-harris"], "")
        self.assertEqual(hashes["candidate-vance"], "")
        self.assertEqual(hashes["gov-kentucky"], "governor/KY/")
        self.assertEqual(hashes["gov-mississippi"], "governor/MS/")
        self.assertEqual(hashes["gov-louisiana"], "governor/LA/")
        self.assertEqual(hashes["senate-minnesota"], "senate/MN/")
        self.assertEqual(hashes["senate-georgia"], "senate/GA/")
        self.assertEqual(hashes["senate-minnesota (special, nov 2027)"], "senate/MN/")
        self.assertEqual(mapping["map_share"], "stage")
        home = (self.out / "index.html").read_text(encoding="utf-8")
        self.assertIn('id="polls"', home)
        stage = (self.out / "assets" / "stage.js").read_text(encoding="utf-8")
        # The Brier comes from the bundle (stage.json market_grade), printed to four places, never typed into the script.
        self.assertIn("toFixed(4)", stage)
        self.assertNotIn("g.brier.toFixed(3)", stage)
        self.assertNotIn("0.112", stage)
        sj = json.loads((self.out / "data" / "stage.json").read_text(encoding="utf-8")) if (self.out / "data" / "stage.json").exists() else None
        if sj is not None:
            self.assertEqual(sj["market_grade"]["brier"], 0.1117)
        method = (self.out / "methodology" / "index.html").read_text(encoding="utf-8")
        self.assertIn("0.1117", method)

    def test_share_tags_filled(self):
        text = (self.out / "state" / "PA" / "index.html").read_text(encoding="utf-8")
        self.assertNotIn("<!-- share-tags -->", text)
        self.assertIn("/og/state-PA.png", text)
        with Image.open(self.out / "og" / "state-PA.png") as img:
            self.assertEqual(img.size, (1200, 630))

    def test_brier_kept_in_desk_json(self):
        ml = json.loads((self.out / "data" / "desk" / "market_links.json").read_text())
        self.assertEqual(ml["historical_2026_scorecard"]["brier_market"], 0.1117)
        method = (self.out / "methodology" / "index.html").read_text(encoding="utf-8")
        self.assertIn("0.1117", method)
        self.assertNotIn("0.112", method)
        self.assertNotIn("0.295", method)
        self.assertNotIn("0.264", method)
        score = json.loads((self.out / "releases" / "v0.19.4" / "market_scorecard.json").read_text())
        self.assertEqual(score["summary"]["brier"], 0.1117)

class NegativeGates(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp(prefix="site43-neg-"))
        cls.clean = cls.tmp / "clean"
        proc = subprocess.run(
            [
                sys.executable,
                str(PUB / "build.py"),
                "--release",
                str(RELEASE),
                "--out",
                str(cls.clean),
                "--work",
                str(cls.tmp / "work"),
                "--force-fixture",
            ],
            capture_output=True,
            text=True,
        )
        if proc.returncode != 0:
            raise RuntimeError(proc.stdout + proc.stderr)

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp, ignore_errors=True)

    def poisoned(self, name: str) -> Path:
        dest = self.tmp / name
        if dest.exists():
            shutil.rmtree(dest)
        shutil.copytree(self.clean, dest)
        return dest

    def cli(self, site: Path) -> int:
        return subprocess.run(
            [
                sys.executable,
                str(PUB / "gates" / "run_gates.py"),
                "--site-dir",
                str(site),
                "--release",
                str(RELEASE),
            ],
            capture_output=True,
            text=True,
        ).returncode

    def test_gate1_price_on_market_link_fails_build(self):
        site = self.poisoned("g1")
        path = site / "data" / "desk" / "market_links.json"
        obj = json.loads(path.read_text())
        obj["rows"][0]["price"] = 0.67
        path.write_text(json.dumps(obj))
        rehash_publishing(site)
        res = run_gates.run(site, gates=(1,), release=RELEASE)
        self.assertTrue(res["gate1_market_links"])
        self.assertNotEqual(self.cli(site), 0)

    def test_gate1_embedded_html_price_fails(self):
        site = self.poisoned("g1html")
        page = site / "index.html"
        text = page.read_text()
        text = text.replace(
            "</body>",
            '<script type="application/json">{"market_links":[{"race_id":"2028-PRES-US","url":"https://kalshi.com/x","price":0.55}]}</script></body>',
        )
        page.write_text(text)
        rehash_publishing(site)
        res = run_gates.run(site, gates=(1,), release=RELEASE)
        self.assertTrue(res["gate1_market_links"])

    def test_gate2_aaa_sentinel_fails_build(self):
        site = self.poisoned("g2")
        path = site / "data" / "desk" / "gas_eia_only.json"
        obj = json.loads(path.read_text())
        obj["series"] = [{"month": "2026-12", "price": 3.489, "source_provider": "AAA"}]
        path.write_text(json.dumps(obj))
        rehash_publishing(site)
        res = run_gates.run(site, gates=(2,), release=RELEASE)
        self.assertTrue(res["gate2_gas_aaa_eia"])
        self.assertNotEqual(self.cli(site), 0)

    def test_gate3_umich_row_fails_build(self):
        site = self.poisoned("g3u")
        (site / "data" / "desk" / "econ.json").write_text(
            json.dumps({"econ": [{"k": "Consumer sentiment (Michigan index)", "v": 51.5}]})
        )
        rehash_publishing(site)
        res = run_gates.run(site, gates=(3,), release=RELEASE)
        self.assertTrue(res["gate3_umich_cook"])
        self.assertNotEqual(self.cli(site), 0)

    def test_gate3_cook_rating_fails_build(self):
        site = self.poisoned("g3c")
        (site / "data" / "desk" / "ratings.json").write_text(
            json.dumps({"ratings": {"Senate-WI": {"Cook": "Toss-up"}}})
        )
        rehash_publishing(site)
        res = run_gates.run(site, gates=(3,), release=RELEASE)
        self.assertTrue(res["gate3_umich_cook"])

    def test_gate3_ask_box_and_claude_link_fail(self):
        site = self.poisoned("g3ask")
        page = site / "index.html"
        page.write_text(
            page.read_text()
            + '<div class="askcard">Ask the model</div>'
            + '<a href="https://claude.ai/artifact/N1WMz13w3Fn76UpnYQdwCV">x</a>'
        )
        rehash_publishing(site)
        res = run_gates.run(site, gates=(3,), release=RELEASE)
        joined = "\n".join(res["gate3_umich_cook"])
        self.assertIn("Ask the model", joined)
        self.assertIn("claude.ai/artifact", joined)

    def test_gate4_hash_drift_fails_build(self):
        site = self.poisoned("g4")
        page = site / "index.html"
        page.write_text(page.read_text() + "<!-- tamper -->")
        # Do not rehash: Gate 4 must catch the drift.
        res = run_gates.run(site, gates=(4,), release=RELEASE)
        self.assertTrue(any("drift" in x for x in res["gate4_hash_integrity"]))
        self.assertNotEqual(self.cli(site), 0)

    def test_gate4_release_tamper_fails(self):
        site = self.poisoned("g4rel")
        target = site / "releases" / "v0.19.4" / "topline.json"
        target.write_text(target.read_text() + " ")
        rehash_publishing(site)
        res = run_gates.run(site, gates=(4,), release=RELEASE)
        self.assertTrue(any("hash mismatch" in x for x in res["gate4_hash_integrity"]))


class SchemaGuard(unittest.TestCase):
    def test_unknown_major_refused(self):
        tmp = Path(tempfile.mkdtemp(prefix="site43-schema-"))
        try:
            shutil.copytree(RELEASE, tmp / "rel")
            man = json.loads((tmp / "rel" / "manifest.json").read_text())
            man["schema_version"] = "2.0.0"
            (tmp / "rel" / "manifest.json").write_text(json.dumps(man))
            with self.assertRaises(SystemExit):
                compile_desk.verify_bundle(tmp / "rel")
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    unittest.main(verbosity=2)

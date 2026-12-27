#!/usr/bin/env python3
"""Unit tests for tools/release_check.py (G6), and the real repo passing it. Run: python3 tools/test_release_check.py"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from release_check import problems  # noqa: E402

FILES = [
    ".github/workflows/apk.yml",
    ".github/workflows/pages.yml",
    "vite.config.ts",
    "android/app/src/main/AndroidManifest.xml",
    "android/app/build.gradle",
    "android/app/debug.keystore",
]


def copy() -> str:
    root = tempfile.mkdtemp()
    for rel in FILES:
        os.makedirs(os.path.dirname(os.path.join(root, rel)), exist_ok=True)
        shutil.copy(os.path.join(ROOT, rel), os.path.join(root, rel))
    return root


def edit(root: str, rel: str, old: str, new: str) -> None:
    path = os.path.join(root, rel)
    with open(path) as fh:
        text = fh.read()
    assert old in text, f"{old!r} not in {rel}"
    with open(path, "w") as fh:
        fh.write(text.replace(old, new))


class ReleaseCheck(unittest.TestCase):
    def setUp(self):
        self.root = copy()

    def tearDown(self):
        shutil.rmtree(self.root)

    def found(self) -> str:
        return "\n".join(problems(self.root))

    def test_repo_passes(self):
        self.assertEqual(problems(ROOT), [])

    def test_no_release_latest_fails(self):
        edit(self.root, FILES[0], "gh release create latest", "gh release create nightly")
        self.assertIn("no release named latest", self.found())

    def test_no_assemble_debug_fails(self):
        edit(self.root, FILES[0], "./gradlew assembleDebug", "./gradlew assembleRelease")
        self.assertIn("assembleDebug", self.found())

    def test_no_unit_test_step_fails(self):
        edit(self.root, FILES[0], "./gradlew testDebugUnitTest", "./gradlew tasks")
        self.assertIn("testDebugUnitTest", self.found())

    def test_no_push_to_main_fails(self):
        edit(self.root, FILES[0], "branches: [main]", "branches: [dev]")
        self.assertIn("apk.yml: no push-to-main trigger", self.found())

    def test_not_prerelease_fails(self):
        edit(self.root, FILES[0], "--prerelease \\\n", "\\\n")
        self.assertIn("prerelease", self.found())

    def test_wrong_asset_name_fails(self):
        edit(self.root, FILES[0], "gh release create latest groovebox-debug.apk", "gh release create latest app.apk")
        self.assertIn("groovebox-debug.apk", self.found())

    def test_no_write_permission_fails(self):
        edit(self.root, FILES[0], "contents: write", "contents: read")
        self.assertIn("contents: write", self.found())

    def test_bad_yaml_fails(self):
        edit(self.root, FILES[0], "jobs:", "jobs: [")
        self.assertIn("does not parse", self.found())

    def test_shared_concurrency_group_fails(self):
        edit(self.root, FILES[0], "group: apk", "group: pages")
        self.assertIn("share a concurrency group", self.found())

    def test_pages_build_changed_fails(self):
        edit(self.root, FILES[1], "- run: npm run build", "- run: npm run build:android")
        self.assertIn("pages.yml: no longer runs npm run build", self.found())

    def test_pages_path_changed_fails(self):
        edit(self.root, FILES[1], "path: dist", "path: android")
        self.assertIn("pages.yml: no longer uploads dist", self.found())

    def test_base_changed_fails(self):
        edit(self.root, FILES[2], 'base: "./"', 'base: "/groovebox/"')
        self.assertIn("base", self.found())

    def test_foreground_service_fails(self):
        edit(
            self.root,
            FILES[3],
            '<uses-permission android:name="android.permission.INTERNET" />',
            '<uses-permission android:name="android.permission.INTERNET" />\n'
            '    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />',
        )
        self.assertIn("FOREGROUND_SERVICE", self.found())

    def test_wake_lock_fails(self):
        edit(
            self.root,
            FILES[3],
            '<uses-permission android:name="android.permission.INTERNET" />',
            '<uses-permission android:name="android.permission.WAKE_LOCK" />',
        )
        self.assertIn("WAKE_LOCK", self.found())

    def test_service_element_fails(self):
        edit(self.root, FILES[3], "</application>", '<service android:name=".Player" /></application>')
        self.assertIn("<service>", self.found())

    def test_setup_android_fails(self):
        edit(self.root, FILES[0], "      - run: npm ci", "      - uses: android-actions/setup-android@v3\n      - run: npm ci")
        self.assertIn("setup-android", self.found())

    def test_cancel_in_progress_fails(self):
        edit(self.root, FILES[0], "cancel-in-progress: false", "cancel-in-progress: true")
        self.assertIn("cancel-in-progress", self.found())

    def test_other_keystore_fails(self):
        for rel in ("android/app/release.keystore", "android/upload.jks", "keys/debug.keystore"):
            path = os.path.join(self.root, rel)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            shutil.copy(os.path.join(ROOT, FILES[5]), path)
        found = self.found()
        for rel in ("android/app/release.keystore", "android/upload.jks", "keys/debug.keystore"):
            self.assertIn(f"{rel}: a keystore other than", found)

    def test_debug_keystore_missing_fails(self):
        os.remove(os.path.join(self.root, FILES[5]))
        self.assertIn("debug.keystore: missing", self.found())

    def test_release_signing_config_fails(self):
        edit(
            self.root,
            FILES[4],
            "    signingConfigs {\n",
            '    signingConfigs {\n        release {\n            storeFile file("release.jks")\n        }\n',
        )
        self.assertIn("a signing config other than debug", self.found())

    def test_release_build_type_signed_fails(self):
        edit(self.root, FILES[4], "        release {\n", "        release {\n            signingConfig signingConfigs.debug\n")
        self.assertIn("release build type has a signing config", self.found())

    def test_debug_not_signed_with_fixed_key_fails(self):
        edit(self.root, FILES[4], "            signingConfig signingConfigs.debug\n", "")
        self.assertIn("debug build type is not signed", self.found())
        edit(self.root, FILES[4], 'file("debug.keystore")', 'file(System.getenv("KS"))')
        self.assertIn("does not use debug.keystore", self.found())


class PlayListing(unittest.TestCase):
    """PL-11: the listing in fastlane/, by the check of scripts/release/release.py, which also passes when there is none."""

    BASE = os.path.join("fastlane", "metadata", "android", "en-US")

    def listing(self, root: str) -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "release", "release.py"), "listing"],
                              cwd=root, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)

    def test_the_repo_is_inside_the_limits_of_play(self):
        got = self.listing(ROOT)
        self.assertEqual(got.returncode, 0, got.stdout)
        for name in ("title.txt", "short_description.txt", "full_description.txt"):
            with open(os.path.join(ROOT, self.BASE, name), encoding="utf-8") as fh:
                self.assertTrue(fh.read().strip(), name)
        for name, count in (("icon.png", 0), ("featureGraphic.png", 0), ("phoneScreenshots", 5),
                            ("sevenInchScreenshots", 2), ("tenInchScreenshots", 2)):
            path = os.path.join(ROOT, self.BASE, "images", name)
            self.assertTrue(os.path.exists(path), name)
            if count:
                self.assertEqual(len(os.listdir(path)), count, name)


class InstalledName(unittest.TestCase):
    """KS-NAME: the name under the icon after installing. The identity of the app and the name inside the page stay."""

    NAME = "ks grv"  # the one constant: every place of the name is held to it
    ANDROID = "{http://schemas.android.com/apk/res/android}"

    def read(self, *rel: str) -> str:
        with open(os.path.join(ROOT, *rel), encoding="utf-8") as fh:
            return fh.read()

    def strings(self) -> dict:
        root = ET.fromstring(self.read("android", "app", "src", "main", "res", "values", "strings.xml"))
        return {e.get("name"): e.text for e in root.iter("string")}

    def page(self) -> dict:
        """What index.html says of itself: its meta tags by name, its title, and the rel of each link."""
        said = {"meta": {}, "title": "", "rel": []}

        class Head(HTMLParser):
            inside = False

            def handle_starttag(self, tag, attrs):
                a = dict(attrs)
                self.inside = tag == "title"
                if tag == "meta" and a.get("name"):
                    said["meta"][a["name"]] = a.get("content")
                if tag == "link":
                    said["rel"].append(a.get("rel"))

            def handle_endtag(self, tag):
                self.inside = False

            def handle_data(self, data):
                if self.inside:
                    said["title"] += data

        Head().feed(self.read("index.html"))
        return said

    def test_the_label_of_the_apk(self):
        app = ET.fromstring(self.read("android", "app", "src", "main", "AndroidManifest.xml")).find("application")
        strings = self.strings()
        # the launcher shows the label of the activity, the settings of the phone the label of the application
        for part in (app, app.find("activity")):
            label = part.get(self.ANDROID + "label")
            self.assertTrue(label.startswith("@string/"), label)
            self.assertEqual(strings[label.removeprefix("@string/")], self.NAME, label)

    def test_the_name_in_the_capacitor_config(self):
        self.assertIn(f'appName: "{self.NAME}",', self.read("capacitor.config.ts"))

    def test_the_name_in_the_play_listing(self):
        self.assertEqual(self.read(PlayListing.BASE, "title.txt").strip(), self.NAME)

    def test_the_name_of_the_web_app_on_a_home_screen(self):
        # Chrome reads application-name and Safari apple-mobile-web-app-title before the title of the tab
        page = self.page()
        for name in ("application-name", "apple-mobile-web-app-title"):
            self.assertEqual(page["meta"].get(name), self.NAME, name)

    def test_it_is_the_same_app_as_before(self):
        self.assertEqual(self.strings()["package_name"], "com.apcanario.groovebox")
        self.assertIn('appId: "com.apcanario.groovebox",', self.read("capacitor.config.ts"))
        self.assertIn('applicationId "com.apcanario.groovebox"', self.read("android", "app", "build.gradle"))
        page = self.page()
        self.assertEqual(page["title"], "grv")
        # there is no web manifest, so there is no id, start_url or scope: one that comes must carry the name too
        self.assertNotIn("manifest", page["rel"])


# A stand-in for `gh` and `curl` (GR-20): one JSON file is GitHub. Each call of the API holds the lock alone, so two runs
# at once mix as they would there. `late`: GitHub handles a deleted tag after the answer, and a release that has lost its
# tag becomes a draft. That is a model of 26 Dec 2026, not a proof of it.
STAND_IN = r"""#!/usr/bin/env python3
import fcntl, json, os, sys, time
STATE, FAULT = os.environ["STATE"], os.environ.get("FAULT", "")
A = sys.argv[1:]

def call(fn):
    time.sleep(0.02)
    with open(STATE, "r+") as fh:
        fcntl.flock(fh, fcntl.LOCK_EX)
        s = json.load(fh)
        out = fn(s)
        fh.seek(0); fh.truncate(); json.dump(s, fh)
    return out

def die(msg, code=1):
    print(msg, file=sys.stderr); sys.exit(code)

def opt(*names):
    return next((A[i + 1] for i, a in enumerate(A) if a in names), None)

def field(name):
    return next((a.split("=", 1)[1] for a in A if a.startswith(name + "=")), None)

def published(s):
    return next((r for r in s["releases"] if not r["draft"] and "latest" in s["tags"]), None)

def find(s):
    return published(s) or next(iter(s["releases"]), None)

def by_id(s, i):
    return next((r for r in s["releases"] if r["id"] == i), None)

def publish(s, i):
    r, p = by_id(s, i), published(s)
    if r is None or (p and p["id"] != i): return False
    if FAULT != "draft": r["draft"] = False
    s["tags"].setdefault("latest", r["target"])
    return True

def add_file(s, i, name, body):
    r = by_id(s, i)
    if r is None or name in r["files"]: return False
    r["files"][name] = body
    return True

if os.path.basename(sys.argv[0]) == "curl":
    def get(s):
        r = published(s)
        return r and r["files"].get(A[-1].rsplit("/", 1)[1])
    assert A[-1] == "https://github.com/o/r/releases/download/latest/groovebox-debug.apk", A[-1]
    sys.exit(0 if call(get) and FAULT != "404" else 22)

if A[0] == "api":
    path, method = next(a for a in A if a.startswith("repos/")), opt("-X")
    if path == "repos/o/r/git/refs/tags/latest" and method == "PATCH":
        assert field("force") == "true"
        ok = call(lambda s: "latest" in s["tags"] and s["tags"].update(latest=field("sha")) is None)
        ok or die("gh: Reference does not exist (HTTP 422)")
    elif path == "repos/o/r/git/refs" and field("ref") == "refs/tags/latest":
        ok = call(lambda s: "latest" not in s["tags"] and s["tags"].update(latest=field("sha")) is None)
        ok or die("gh: Reference already exists (HTTP 422)")
    elif path == "repos/o/r/releases/tags/latest" and opt("--jq") == ".draft":
        r = call(published)
        print("false" if r else '{"message":"Not Found"}')
        r or die("gh: Not Found (HTTP 404)")
    else:
        die("stand-in: unknown call " + " ".join(A), 99)
    sys.exit(0)

assert A[0] == "release" and A[2] == "latest", A
name = "groovebox-debug.apk"
release = call(find)
if A[1] == "create":
    if call(published): die("a release with the same tag name already exists: latest")
    def new(s):
        s["next"] += 1
        s["releases"].append({"id": s["next"], "draft": True, "prerelease": "--prerelease" in A, "files": {},
                              "notes": opt("--notes"), "target": opt("--target")})
        return s["next"]
    i = call(new)
    ok = FAULT != "upload" and call(lambda s: add_file(s, i, name, open(name).read())) and call(lambda s: publish(s, i))
    if not ok:
        call(lambda s: s["releases"].remove(by_id(s, i)))
        die("HTTP 422")
    sys.exit(0)
if release is None: die("release not found")
i = release["id"]
if A[1] == "delete":
    def drop(s):
        s["releases"].remove(by_id(s, i))
        if "--cleanup-tag" in A and s["tags"].pop("latest", None): s["late"] = True
    call(drop)
elif A[1] == "upload":
    if name in release["files"]:
        "--clobber" in A or die("asset under the same name already exists")
        call(lambda s: by_id(s, i)["files"].pop(name, None)) or die("HTTP 404: the old file is gone")
    if FAULT == "upload" or not call(lambda s: add_file(s, i, name, open(name).read())): die("HTTP 422: upload")
elif A[1] == "edit":
    call(lambda s: by_id(s, i).update(notes=opt("--notes"), prerelease="--prerelease" in A))
    if "--draft=false" in A and not call(lambda s: publish(s, i)): die("HTTP 422: already_exists")
elif A[1] != "view":
    die("stand-in: unknown call " + " ".join(A), 99)
"""

OLD, NEW, OTHER = "a" * 40, "b" * 40, "c" * 40


class PublishLatest(unittest.TestCase):
    """GR-20: the step "Publish release latest" of apk.yml, run as it stands there against the stand-in."""

    def setUp(self):
        self.dir = tempfile.mkdtemp()
        for name in ("gh", "curl"):
            path = os.path.join(self.dir, "bin", name)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, "w") as fh:
                fh.write(STAND_IN)
            os.chmod(path, 0o755)
        with open(os.path.join(ROOT, FILES[0])) as fh:
            steps = yaml.safe_load(fh)["jobs"]["apk"]["steps"]
        with open(os.path.join(self.dir, "step.sh"), "w") as fh:
            fh.write(next(s["run"] for s in steps if s.get("name") == "Publish release latest"))
        self.state()

    def tearDown(self):
        shutil.rmtree(self.dir)

    def state(self, releases=(), tag=None):
        rel = [{"id": 1, "prerelease": True, "notes": f"Debug APK built from {OLD}.", "target": OLD, **r} for r in releases]
        with open(os.path.join(self.dir, "state.json"), "w") as fh:
            json.dump({"releases": rel, "tags": {"latest": tag} if tag else {}, "late": False, "next": 1}, fh)

    def start(self, sha=NEW, fault=""):
        cwd = os.path.join(self.dir, sha[:1])
        os.makedirs(cwd, exist_ok=True)
        with open(os.path.join(cwd, "groovebox-debug.apk"), "w") as fh:
            fh.write(f"apk of {sha}")
        env = {**os.environ, "PATH": os.path.join(self.dir, "bin") + os.pathsep + os.environ["PATH"], "GITHUB_SHA": sha,
               "GITHUB_REPOSITORY": "o/r", "STATE": os.path.join(self.dir, "state.json"), "FAULT": fault}
        # as the runner starts it: bash -e
        return subprocess.Popen(["bash", "-e", os.path.join(self.dir, "step.sh")], cwd=cwd, env=env, text=True,
                                stdout=subprocess.PIPE, stderr=subprocess.STDOUT)

    def run_step(self, **kw):
        p = self.start(**kw)
        out = p.communicate(timeout=60)[0]
        self.assertNotIn("stand-in: unknown call", out)
        return p.returncode, out

    def github(self) -> dict:
        """GitHub after the run, with its late work done."""
        with open(os.path.join(self.dir, "state.json")) as fh:
            s = json.load(fh)
        if s["late"]:
            for r in s["releases"]:
                r["draft"] = True
        return s

    def assert_out(self, sha=NEW):
        s = self.github()
        self.assertEqual(len(s["releases"]), 1)
        r = s["releases"][0]
        self.assertIs(r["draft"], False, "the release is a draft: the download gives 404")
        self.assertIs(r["prerelease"], True)
        self.assertEqual(s["tags"], {"latest": sha})
        self.assertEqual(r["files"], {"groovebox-debug.apk": f"apk of {sha}"})
        self.assertIn(sha, r["notes"])
        return r

    def there(self, **kw):
        self.state([{"draft": False, "files": {"groovebox-debug.apk": "apk of old"}, **kw}], OLD)

    def test_no_release_yet(self):
        code, out = self.run_step()
        self.assertEqual(code, 0, out)
        self.assert_out()

    def test_a_tag_without_a_release(self):
        self.state(tag=OLD)
        code, out = self.run_step()
        self.assertEqual(code, 0, out)
        self.assert_out()

    def test_a_release_there_is_kept(self):
        self.there()
        code, out = self.run_step()
        self.assertEqual(code, 0, out)
        self.assertEqual(self.assert_out()["id"], 1, "a new release was made")

    def test_a_draft_there_is_published(self):
        for tag in (OLD, None):
            with self.subTest(tag=tag):
                self.state([{"draft": True, "files": {"groovebox-debug.apk": "apk of old"}}], tag)
                code, out = self.run_step()
                self.assertEqual(code, 0, out)
                self.assert_out()

    def test_a_failed_upload_is_red_and_the_next_run_repairs_it(self):
        self.there()
        self.assertNotEqual(self.run_step(fault="upload")[0], 0)
        code, out = self.run_step(sha=OTHER)
        self.assertEqual(code, 0, out)
        self.assert_out(OTHER)

    def test_a_draft_or_a_404_at_the_end_is_red(self):
        for fault in ("draft", "404"):
            with self.subTest(fault=fault):
                self.state([{"draft": True, "files": {}}], OLD)
                code, out = self.run_step(fault=fault)
                self.assertNotEqual(code, 0)
                self.assertIn("::error::", out)

    def test_a_second_run_at_once(self):
        # `concurrency` keeps two runs apart; without it one may go red, but a download must stand at the end
        for there in (True, False):
            for turn in range(8):
                with self.subTest(there=there, turn=turn):
                    self.there() if there else self.state()
                    runs = [self.start(NEW), self.start(OTHER)]
                    outs = [p.communicate(timeout=60)[0] for p in runs]
                    self.assertIn(0, [p.returncode for p in runs], "\n".join(outs))
                    s = self.github()
                    self.assertEqual([r["draft"] for r in s["releases"]], [False])
                    self.assertIn("groovebox-debug.apk", s["releases"][0]["files"])


if __name__ == "__main__":
    unittest.main()

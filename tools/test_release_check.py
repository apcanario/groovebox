#!/usr/bin/env python3
"""Unit tests for tools/release_check.py (G6), and the real repo passing it. Run: python3 tools/test_release_check.py"""
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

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


if __name__ == "__main__":
    unittest.main()

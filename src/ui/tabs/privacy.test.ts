import { describe, expect, it } from "vitest";
import type { VNode } from "preact";
import capacitor from "../../../capacitor.config.ts?raw";
import page from "../../../public/privacy.html?raw";
import forms from "../../../store/forms.md?raw";
import listing from "../../../store/README.md?raw";
import mixSrc from "./MixTab.tsx?raw";
import { PRIVACY_URL, PrivacyLink } from "./MixTab.tsx";

describe("the link to the privacy page (PL-8)", () => {
  it("goes to the page that Google Play has, which this repo publishes", () => {
    expect(listing).toContain(`**Privacy policy URL:** ${PRIVACY_URL} `);
    expect(forms).toContain(`\`${PRIVACY_URL}\``);
    expect(page).toContain("<h1>grv: privacy policy</h1>");
  });

  it("is a plain link in a new tab, so the page that plays stays", () => {
    const a = PrivacyLink() as VNode<Record<string, unknown>>;
    expect(a.type).toBe("a");
    expect(a.props).toMatchObject({ href: PRIVACY_URL, target: "_blank", rel: "noopener", children: "Privacy policy" });
    expect(a.props.onClick).toBeUndefined();
  });

  it("stands in the Mix in pages and in the whole Mix, one time each", () => {
    const code = mixSrc.replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "");
    expect(code.match(/<PrivacyLink \/>/g)).toHaveLength(2);
  });

  // Capacitor's Bridge.launchIntent gives an address to the phone's browser when its host is not the app's own
  // (https://localhost) and no allowNavigation or server entry names it: then the app's own page is never left.
  it("leaves the APK for the phone's browser", () => {
    expect(new URL(PRIVACY_URL).protocol).toBe("https:");
    expect(new URL(PRIVACY_URL).hostname).not.toBe("localhost");
    expect(capacitor).not.toMatch(/allowNavigation|server\s*:|hostname/);
  });
});

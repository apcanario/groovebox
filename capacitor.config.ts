import type { CapacitorConfig } from "@capacitor/cli";

// G6: the APK wraps the built web app (dist/, built with `npm run build:android`).
const config: CapacitorConfig = {
  appId: "com.apcanario.groovebox",
  appName: "Groovebox",
  webDir: "dist",
  android: { backgroundColor: "#0b0b0b" },
};

export default config;

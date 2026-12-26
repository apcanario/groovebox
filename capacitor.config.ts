import type { CapacitorConfig } from "@capacitor/cli";

// G6: the APK wraps the built web app (dist/, built with `npm run build:android`).
const config: CapacitorConfig = {
  appId: "com.apcanario.groovebox",
  appName: "KS GRV",
  webDir: "dist",
  android: { backgroundColor: "#d0cdc5" },
};

export default config;

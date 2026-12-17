
import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "id.pajarastudio.admin",
  appName: "Pajara Admin",
  webDir: "out",

  server: {
    url: "https://pajara-admin.pajarastd.workers.dev",
    cleartext: false,
    androidScheme: "https",
  },

  android: {
    allowMixedContent: false,
  },
};

export default config;

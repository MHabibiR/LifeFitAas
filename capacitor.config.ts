import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.litefit.kesehatan',
  appName: 'LiteFIT',
  webDir: 'www',
  bundledWebRuntime: false,
  plugins: {
      Keyboard: {
        resize: 'body',
      },
    },
};

export default config;
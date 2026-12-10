import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kotagroupindia.app',
  appName: 'Kota Group India',
  webDir: 'frontend/dist',
  server: {
    androidScheme: 'https',
    cleartext: false
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false
  },
  plugins: {
    App: {
      disableBackButtonHandler: false
    }
  }
};

export default config;

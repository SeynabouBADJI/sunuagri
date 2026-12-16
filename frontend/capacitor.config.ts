import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'sn.sunuagri.app',
  appName: 'SunuAgri',
  webDir: 'dist/frontend/browser',

  server: {
    androidScheme: 'http',
    cleartext: true
  },

  android: {
    allowMixedContent: true
  }
};

export default config;
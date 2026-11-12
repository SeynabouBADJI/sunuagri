
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'sn.sunuagri.app',
  appName: 'SunuAgri',
  webDir: 'dist/frontend/browser',

  server: {
    androidScheme: 'https',   // autorise HTTPS
    cleartext: true,   
    allowNavigation: ['172.20.10.2'],  }    

  android: {
    allowMixedContent: true,  // autorise le mélange HTTP/HTTPS
  },
};

export default config;
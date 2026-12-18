import { CapacitorConfig } from '@capacitor/cli';

// The native app ships the built web bundle from `dist` (no remote URL), and
// talks to the same Supabase backend as the website.
const config: CapacitorConfig = {
  // Permanent once the app is published to App Store Connect.
  appId: 'com.ontrackle.app',
  appName: 'Trackle',
  webDir: 'dist',
};

export default config;

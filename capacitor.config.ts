import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.shreeniwas.member',
  appName: 'Shreeniwas',
  webDir: 'dist',
  backgroundColor: '#f3f8ec',
  android: {
    // Assets are bundled in the APK; nothing is loaded from a remote server.
    allowMixedContent: false,
  },
  plugins: {
    SystemBars: {
      // Edge-to-edge; the app already pads with env(safe-area-inset-*) (viewport-fit=cover).
      insetsHandling: 'native',
      initialViewportFitValueHint: 'cover',
      // The app is light-only: dark status-bar icons, even when the phone is in dark mode.
      style: 'LIGHT',
    },
  },
}

export default config

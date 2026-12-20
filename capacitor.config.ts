import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'pet.atum.app',
  appName: 'atum',
  webDir: 'dist-mobile',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
  },
  android: {
    backgroundColor: '#FAF7F0',
  },
  ios: {
    backgroundColor: '#FAF7F0',
    contentInset: 'automatic',
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 450,
      launchFadeOutDuration: 200,
      backgroundColor: '#FAF7F0',
      showSpinner: false,
    },
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#FAF7F0',
    },
    SystemBars: {
      insetsHandling: 'native',
      style: 'LIGHT',
    },
    SocialLogin: {
      providers: {
        google: true,
        apple: true,
        facebook: false,
        twitter: false,
      },
    },
  },
}

export default config

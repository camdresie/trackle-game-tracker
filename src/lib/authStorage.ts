import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

// In the native app the session lives in native key-value storage, because iOS
// can evict a webview's localStorage and sign the user out. The website keeps
// using localStorage.
const nativeStorage = {
  getItem: async (key: string) => (await Preferences.get({ key })).value,
  setItem: (key: string, value: string) => Preferences.set({ key, value }),
  removeItem: (key: string) => Preferences.remove({ key }),
};

export const authStorage = Capacitor.isNativePlatform() ? nativeStorage : localStorage;

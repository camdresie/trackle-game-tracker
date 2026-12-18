import { Capacitor } from '@capacitor/core';

// Links sent by email have to open somewhere that exists outside the device.
// The native app has no public URL of its own, so it points at the website.
export const getWebOrigin = () =>
  Capacitor.isNativePlatform() ? 'https://www.ontrackle.com' : window.location.origin;

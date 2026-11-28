export type AppPlatform = 'web' | 'desktop' | 'mobile';

export const isTauri = (): boolean =>
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

// Tauri hands the WebView no platform identifier, so the native mobile shell is
// recognised from the UA. Mobile *browsers* stay `web` because isTauri() is
// checked first, and only the shells need the mobile catalog.
export const platform: AppPlatform = isTauri()
  ? /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    ? 'mobile'
    : 'desktop'
  : 'web';

/** File System Access API (directory pickers): any browser exposing showDirectoryPicker. Gates This-device mirror UI. */
export const supportsFileAccess = (): boolean =>
  typeof window !== 'undefined' &&
  typeof (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker ===
    'function';

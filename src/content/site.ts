export const APP_STORE_URL = "#"; // TODO: App Store link once the listing is live.
export const MAC_RELEASES_URL = "https://github.com/jmaaarcus/lilypad-releases/releases";
export const MAC_DOWNLOAD_URL = `${MAC_RELEASES_URL}/latest/download/Lilypad.dmg`;
export const TESTFLIGHT_URL = "https://testflight.apple.com/join/HAccFP3v";
export const CONTACT_EMAIL = "quocvo1707@gmail.com";
export const CTA_LABEL = "Download on the App Store";

/** Path helper for files in /public, respecting the Vite base path. */
export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\//, "")}`;

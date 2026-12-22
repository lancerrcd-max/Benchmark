/* Persistence — plain localStorage for a standalone build.
   "shared" is kept as a parameter for API-compatibility with the
   Claude-artifact version of this project (which used window.storage)
   but has no effect here — real multi-device sync needs a backend;
   see README. */

export const INV_KEY = "benchmark:inventory:v1";
export const THEME_KEY = "benchmark:theme:v1";
export const CART_KEY = "benchmark:cart:v1";
export const WISHLIST_KEY = "benchmark:wishlist:v1";
export const ACTIVITY_KEY = "benchmark:activity:v1";
export const MY_RIG_KEY = "benchmark:my-rig:v1";

export function storageGet(key, _shared) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

export function storageSet(key, value, _shared) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    /* best-effort */
  }
}

---
name: Expo web "Nms timeout exceeded" uncaught error
description: Why expo-font throws "6000ms timeout exceeded" unhandledrejection on web and how to stop it
---

# expo-font web FontFaceObserver timeout

On web, `expo-font` (used by `useFonts` and by `@expo/vector-icons`) detects when a
font has rendered using `fontfaceobserver`. The observer measures the test string
`"BESbswy"`; if the font's metrics never change within the timeout it rejects with
`"<n>ms timeout exceeded"` (default 6000). `ExpoFontLoader.web.js` `loadAsync`
injects the `@font-face` CSS *synchronously first*, then returns the observer
promise — so the font/icons actually DO render; the rejection is cosmetic noise.

`FontLoader.web.js` wraps the call in `try/catch`, but that only catches
*synchronous* throws, not the async promise rejection — so it escapes and shows up
as an **uncaught error in the Expo web dev overlay** (`unhandledrejection`,
stack points to `expo-router/entry.bundle` because everything is bundled there).

**Icon fonts always trigger it** because they have no glyphs for B/E/S/b/s/w/y, so
the observer can never detect them.

**Why:** purely a web detection quirk; not a real load failure. Native is
unaffected (no FontFaceObserver).

**How to apply (two-part fix in `app/_layout.tsx`):**
1. Don't pass icon fonts to `useFonts` on web — they render via the CSS
   `@expo/vector-icons` injects automatically:
   `...(Platform.OS === "web" ? {} : { ...Ionicons.font, ...Feather.font })`
2. Add a web-only `window.addEventListener("unhandledrejection", ...)` that calls
   `event.preventDefault()` when the reason message matches `/\d+ms timeout exceeded/`.
   This catches any remaining slow-web-font cases. Keep the regex narrow so real
   errors still surface.

The stack trace pointing at `entry.bundle` is misleading — Metro inlines all
modules. To find the real source, fetch the served bundle
(`http://localhost:<metro-port>/...entry.bundle?...`) and grep the line number
from the stack; node_modules source won't contain the templated string literally.

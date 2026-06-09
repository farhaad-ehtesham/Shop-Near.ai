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

**The actual leak source is `@expo/vector-icons`, not `useFonts`.**
`useFonts` (`FontHooks.js` `useRuntimeFonts`) DOES `.catch()` its rejection into
`error`, so it never leaks. But `@expo/vector-icons` `createIconSet.js` reads
`Font.isLoaded(fontName)` in the icon component's constructor and, if false, runs
`await Font.loadAsync(font)` in an **async `componentDidMount` with no `.catch()`**
— React doesn't await that promise, so the observer rejection becomes the uncaught
error. **Removing icon fonts from `useFonts` on web makes this WORSE**: `isLoaded`
is then false on mount, so vector-icons runs its own uncaught load.

**`preventDefault()` alone does NOT work** — the web dev overlay's handler runs
before a module-scope listener and shows the overlay regardless. Don't rely on it.

**Why `Font.isLoaded` is the lever:** on web, `ExpoFontLoader.web.js` `isLoaded`
and `getLoadedFonts` read the *injected `@font-face` CSS rules* — true the instant
the CSS is injected, regardless of whether the observer resolves/rejects. And
`loadAsync` injects that CSS synchronously before returning the observer promise.

**How to apply (real fix in `app/_layout.tsx`):**
Pre-load the icon fonts at **module scope** (web only), with an explicit
`.catch()`, BEFORE the React tree renders:
`void loadAsync({ ...Ionicons.font, ...Feather.font }).catch(() => {})`.
This injects the `@font-face` CSS synchronously → `Font.isLoaded` returns true
before any icon mounts → vector-icons skips its own uncaught load → and the
`.catch()` absorbs the benign observer timeout. Keep icon fonts OUT of `useFonts`
on web (they're now pre-loaded here). The `unhandledrejection`+`preventDefault`
listener is kept only as a harmless backstop, NOT the primary fix.
**Verify:** load web preview, wait >15s (rejection fires ~9-15s after load), then
`refresh_all_logs` — screenshot only captures logs at the moment of capture.

The stack trace pointing at `entry.bundle` is misleading — Metro inlines all
modules. To find the real source, fetch the served bundle
(`http://localhost:<metro-port>/...entry.bundle?...`) and grep the line number
from the stack; node_modules source won't contain the templated string literally.

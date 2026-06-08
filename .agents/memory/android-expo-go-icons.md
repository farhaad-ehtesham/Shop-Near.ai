---
name: Android Expo Go vector icons not rendering
description: Why @expo/vector-icons render on iOS/web but show blank/boxes on Android Expo Go, and how to fix
---

# Android Expo Go: icons blank but fine on iOS/web

Symptom: `@expo/vector-icons` glyphs render correctly on iOS and web preview but appear blank/as boxes on Android via Expo Go. The JS glyph maps are identical across platforms (they live in node_modules), so a platform-only difference points at **native font registration**, not the icon names.

**Fixes, in order of leverage:**
1. **Align Expo SDK package versions.** Run `pnpm --filter @workspace/mobile exec expo install --fix` then verify with `--check`. A skewed `expo-font` (the package that loads fonts) is the prime suspect — even a patch mismatch can break Android font loading. The Metro startup log prints the exact mismatches.
2. **Prefer Ionicons/Feather over MaterialCommunityIcons.** MCI has heavy glyph-set churn between versions; if the device's bundled font is older than the JS glyph map, glyphs go missing. Ionicons/Feather are far more stable.
3. **Pre-load icon fonts** in the root `_layout` via `useFonts({ ...Ionicons.font, ...Feather.font })` and gate render on `fontsLoaded`.
4. **Update Expo Go on the Android device + full reload.** Expo Go bundles native icon fonts; an outdated Android Expo Go (vs an updated iOS one) is a common cause of the iOS-works/Android-doesn't split. Cannot be fixed from code — instruct the user to update from the Play Store and rescan.

**Why:** iOS vs Android Expo Go can ship different bundled font versions, and native font registration differs by platform; the JS side being identical is what makes this confusing.

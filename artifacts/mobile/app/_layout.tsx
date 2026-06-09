import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { ClerkProvider, ClerkLoaded } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { loadAsync as loadFontsAsync } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AppProvider } from "@/context/AppContext";
import { ThemeProvider } from "@/context/ThemeContext";

// Web-only icon-font handling.
//
// On web, expo-font injects each font's @font-face CSS *synchronously* but then
// returns a FontFaceObserver promise that confirms the load by measuring the
// "BESbswy" test string. Icon fonts (Ionicons/Feather) have no glyphs for those
// letters, so the observer never resolves and rejects with "<n>ms timeout
// exceeded". @expo/vector-icons lazily calls Font.loadAsync() from its icon's
// componentDidMount without a .catch(), so that rejection escapes as an uncaught
// error in the web dev overlay (the icons themselves still render fine via CSS).
//
// Fix: pre-load the icon fonts here, at module scope, with an explicit .catch().
// loadAsync injects the @font-face rule synchronously, which makes
// Font.isLoaded() return true before any icon component mounts — so
// @expo/vector-icons sees the font as loaded and never runs its own uncaught
// load — while our .catch() absorbs the benign observer timeout. This runs once,
// before the React tree renders, so it wins the race against the first icon.
if (Platform.OS === "web" && typeof window !== "undefined") {
  void loadFontsAsync({ ...Ionicons.font, ...Feather.font }).catch(() => {});

  // Backstop: if a font-observer timeout ever surfaces through any other path,
  // swallow only that exact, benign message (anchored match) so the dev overlay
  // stays clean while real rejections still propagate.
  const w = window as typeof window & {
    __fontTimeoutHandlerInstalled?: boolean;
  };
  if (!w.__fontTimeoutHandlerInstalled) {
    w.__fontTimeoutHandlerInstalled = true;
    w.addEventListener("unhandledrejection", (event) => {
      const message =
        typeof event.reason === "string"
          ? event.reason
          : (event.reason?.message ?? "");
      if (/^\d+ms timeout exceeded$/.test(message)) {
        event.preventDefault();
      }
    });
  }
}

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
const proxyUrl = process.env.EXPO_PUBLIC_CLERK_PROXY_URL || undefined;

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen
        name="results"
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="settings"
        options={{ headerShown: false, presentation: "card" }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    // Pre-load icon fonts on native so they render on Android. On web they are
    // pre-loaded at module scope above (with a .catch() for the benign observer
    // timeout), so they are intentionally excluded here.
    ...(Platform.OS === "web" ? {} : { ...Ionicons.font, ...Feather.font }),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      tokenCache={tokenCache}
      proxyUrl={proxyUrl}
    >
      <ClerkLoaded>
        <SafeAreaProvider>
          <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
              <ThemeProvider>
                <AppProvider>
                  <GestureHandlerRootView style={{ flex: 1 }}>
                    <KeyboardProvider>
                      <RootLayoutNav />
                    </KeyboardProvider>
                  </GestureHandlerRootView>
                </AppProvider>
              </ThemeProvider>
            </QueryClientProvider>
          </ErrorBoundary>
        </SafeAreaProvider>
      </ClerkLoaded>
    </ClerkProvider>
  );
}

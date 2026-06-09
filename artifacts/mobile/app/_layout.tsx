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

// On web, expo-font detects font load via FontFaceObserver, which measures the
// "BESbswy" test string and rejects with "<n>ms timeout exceeded" when it can't
// detect the font (icon fonts have no glyphs for those letters; some web fonts
// are slow). The @font-face CSS is injected synchronously, so fonts still render
// — the rejection is benign but otherwise surfaces as an uncaught error in the
// web dev overlay. Swallow only that specific rejection on web.
if (Platform.OS === "web" && typeof window !== "undefined") {
  const w = window as typeof window & {
    __fontTimeoutHandlerInstalled?: boolean;
  };
  // Guard against duplicate registration across Fast Refresh module re-evals.
  if (!w.__fontTimeoutHandlerInstalled) {
    w.__fontTimeoutHandlerInstalled = true;
    w.addEventListener("unhandledrejection", (event) => {
      const message =
        typeof event.reason === "string"
          ? event.reason
          : (event.reason?.message ?? "");
      // Anchored exact match so only the benign font observer timeout is
      // suppressed — real rejections still surface.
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
    // Pre-load icon fonts on native so they render on Android. Skip on web:
    // expo-font's FontFaceObserver detects load via the "BESbswy" test string,
    // which icon fonts have no glyphs for, so it never resolves and rejects with
    // a "6000ms timeout exceeded" unhandled rejection. On web @expo/vector-icons
    // injects the @font-face via CSS automatically, so pre-loading isn't needed.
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

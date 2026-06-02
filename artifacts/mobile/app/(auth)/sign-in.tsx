import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from "react-native";
import { Link, router } from "expo-router";
import { useSignIn } from "@clerk/expo";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { useColors } from "@/hooks/useColors";

export default function SignInScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signIn, errors, fetchStatus } = useSignIn();
  const isWeb = Platform.OS === "web";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [verifyCode, setVerifyCode] = useState("");

  async function handleSignIn() {
    const { error } = await signIn.password({ emailAddress: email, password });
    if (error) return;
    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: ({ decorateUrl }) => {
          const url = decorateUrl("/");
          if (url.startsWith("http") && typeof window !== "undefined") {
            window.location.href = url;
          } else {
            router.replace("/(tabs)");
          }
        },
      });
    }
  }

  async function handleVerify() {
    await signIn.mfa.verifyEmailCode({ code: verifyCode });
    if (signIn.status === "complete") {
      await signIn.finalize({ navigate: () => router.replace("/(tabs)") });
    }
  }

  const loading = fetchStatus === "fetching";
  const canSubmit = !!(email && password) && !loading;

  if (signIn.status === "needs_client_trust") {
    return (
      <AnimatedBackground>
        <View style={[styles.container, { paddingTop: isWeb ? 80 : insets.top + 20, paddingBottom: isWeb ? 40 : insets.bottom + 20 }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.title, { color: colors.foreground }]}>Verify your device</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Enter the code we sent to your email
          </Text>
          <TextInput
            style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
            value={verifyCode}
            onChangeText={setVerifyCode}
            placeholder="6-digit code"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="numeric"
          />
          <Pressable
            onPress={handleVerify}
            disabled={!verifyCode || loading}
            style={[styles.btn, { backgroundColor: colors.foreground, opacity: verifyCode && !loading ? 1 : 0.4 }]}
          >
            {loading
              ? <ActivityIndicator color={colors.background} />
              : <Text style={[styles.btnText, { color: colors.background }]}>Verify</Text>}
          </Pressable>
          <Pressable onPress={() => signIn.mfa.sendEmailCode()} style={styles.textLink}>
            <Text style={[styles.textLinkText, { color: colors.mutedForeground }]}>Resend code</Text>
          </Pressable>
        </View>
      </AnimatedBackground>
    );
  }

  return (
    <AnimatedBackground>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={[styles.container, { paddingTop: isWeb ? 80 : insets.top + 20, paddingBottom: isWeb ? 40 : insets.bottom + 20 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.foreground} />
          </Pressable>

          <Text style={[styles.logo, { color: colors.primary }]}>ShopNear</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Welcome back</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Sign in to access your saved location and items
          </Text>

          <View style={styles.form}>
            <Text style={[styles.label, { color: colors.foreground }]}>Email</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: errors.fields.identifier ? colors.destructive : colors.border }]}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            {errors.fields.identifier && (
              <Text style={[styles.errText, { color: colors.destructive }]}>{errors.fields.identifier.message}</Text>
            )}

            <Text style={[styles.label, { color: colors.foreground, marginTop: 12 }]}>Password</Text>
            <View style={styles.pwWrap}>
              <TextInput
                style={[styles.input, styles.pwInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: errors.fields.password ? colors.destructive : colors.border }]}
                value={password}
                onChangeText={setPassword}
                placeholder="Your password"
                placeholderTextColor={colors.mutedForeground}
                secureTextEntry={!showPassword}
                autoComplete="password"
              />
              <Pressable onPress={() => setShowPassword((v) => !v)} style={styles.eyeBtn}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color={colors.mutedForeground} />
              </Pressable>
            </View>
            {errors.fields.password && (
              <Text style={[styles.errText, { color: colors.destructive }]}>{errors.fields.password.message}</Text>
            )}
          </View>

          <Pressable
            onPress={handleSignIn}
            disabled={!canSubmit}
            style={[styles.btn, { backgroundColor: colors.foreground, opacity: canSubmit ? 1 : 0.4, marginTop: 8 }]}
          >
            {loading
              ? <ActivityIndicator color={colors.background} />
              : <Text style={[styles.btnText, { color: colors.background }]}>Sign in</Text>}
          </Pressable>

          <View style={styles.switchRow}>
            <Text style={[styles.switchText, { color: colors.mutedForeground }]}>Don't have an account? </Text>
            <Link href="/(auth)/sign-up">
              <Text style={[styles.textLinkText, { color: colors.foreground }]}>Sign up</Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedBackground>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, flexGrow: 1 },
  backBtn: { marginBottom: 20, alignSelf: "flex-start" },
  logo: { fontSize: 22, fontWeight: "800" as const, letterSpacing: -0.5, marginBottom: 6 },
  title: { fontSize: 26, fontWeight: "800" as const, letterSpacing: -0.5, marginBottom: 6 },
  subtitle: { fontSize: 14, lineHeight: 20, marginBottom: 28 },
  form: { gap: 4 },
  label: { fontSize: 14, fontWeight: "600" as const, marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15 },
  pwWrap: { position: "relative" },
  pwInput: { paddingRight: 46 },
  eyeBtn: { position: "absolute", right: 14, top: 14 },
  errText: { fontSize: 12, marginTop: 4 },
  btn: { borderRadius: 14, paddingVertical: 16, alignItems: "center", justifyContent: "center", marginTop: 20 },
  btnText: { fontSize: 17, fontWeight: "700" as const },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 20 },
  switchText: { fontSize: 14 },
  textLink: { alignSelf: "center", marginTop: 14 },
  textLinkText: { fontSize: 14, fontWeight: "600" as const, textDecorationLine: "underline" },
});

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
import { useSignUp } from "@clerk/expo";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { useColors } from "@/hooks/useColors";

export default function SignUpScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signUp, errors, fetchStatus } = useSignUp();
  const isWeb = Platform.OS === "web";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");

  async function handleSignUp() {
    const { error } = await signUp.password({ emailAddress: email, password });
    if (error) return;
    await signUp.verifications.sendEmailCode();
  }

  async function handleVerify() {
    await signUp.verifications.verifyEmailCode({ code });
    if (signUp.status === "complete") {
      await signUp.finalize({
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

  const loading = fetchStatus === "fetching";
  const canSubmit = !!(email && password) && !loading;
  const needsVerify =
    signUp.status === "missing_requirements" &&
    signUp.unverifiedFields.includes("email_address") &&
    signUp.missingFields.length === 0;

  if (needsVerify) {
    return (
      <AnimatedBackground>
        <View style={[styles.container, { paddingTop: isWeb ? 80 : insets.top + 20, paddingBottom: isWeb ? 40 : insets.bottom + 20 }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.title, { color: colors.foreground }]}>Check your email</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            We sent a verification code to {email}
          </Text>
          <Text style={[styles.label, { color: colors.foreground }]}>Verification code</Text>
          <TextInput
            style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: errors.fields.code ? colors.destructive : colors.border }]}
            value={code}
            onChangeText={setCode}
            placeholder="6-digit code"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="numeric"
          />
          {errors.fields.code && (
            <Text style={[styles.errText, { color: colors.destructive }]}>{errors.fields.code.message}</Text>
          )}
          <Pressable onPress={handleVerify} disabled={!code || loading} style={[styles.btn, { opacity: code && !loading ? 1 : 0.4, marginTop: 20 }]}>
            <LinearGradient colors={["#22c55e", "#16a34a"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.btnInner, { borderRadius: colors.radius }]}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Verify & Continue</Text>}
            </LinearGradient>
          </Pressable>
          <Pressable onPress={() => signUp.verifications.sendEmailCode()} style={styles.link}>
            <Text style={[styles.linkText, { color: colors.primary }]}>Resend code</Text>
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

          <View style={styles.logoRow}>
            <Text style={[styles.logo, { color: colors.primary }]}>ShopNear</Text>
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>Create account</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Save your location so you never have to type it again
          </Text>

          <View style={styles.form}>
            <Text style={[styles.label, { color: colors.foreground }]}>Email</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, backgroundColor: colors.input, borderColor: errors.fields.emailAddress ? colors.destructive : colors.border }]}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            {errors.fields.emailAddress && (
              <Text style={[styles.errText, { color: colors.destructive }]}>{errors.fields.emailAddress.message}</Text>
            )}

            <Text style={[styles.label, { color: colors.foreground, marginTop: 12 }]}>Password</Text>
            <View style={styles.pwWrap}>
              <TextInput
                style={[styles.input, styles.pwInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: errors.fields.password ? colors.destructive : colors.border }]}
                value={password}
                onChangeText={setPassword}
                placeholder="Create a password"
                placeholderTextColor={colors.mutedForeground}
                secureTextEntry={!showPassword}
                autoComplete="new-password"
              />
              <Pressable onPress={() => setShowPassword((v) => !v)} style={styles.eyeBtn}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color={colors.mutedForeground} />
              </Pressable>
            </View>
            {errors.fields.password && (
              <Text style={[styles.errText, { color: colors.destructive }]}>{errors.fields.password.message}</Text>
            )}
          </View>

          <Pressable onPress={handleSignUp} disabled={!canSubmit} style={[styles.btn, { opacity: canSubmit ? 1 : 0.4, marginTop: 24 }]}>
            <LinearGradient colors={["#22c55e", "#16a34a"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.btnInner, { borderRadius: colors.radius }]}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create account</Text>}
            </LinearGradient>
          </Pressable>

          <View style={styles.switchRow}>
            <Text style={[styles.switchText, { color: colors.mutedForeground }]}>Already have an account? </Text>
            <Link href="/(auth)/sign-in">
              <Text style={[styles.linkText, { color: colors.primary }]}>Sign in</Text>
            </Link>
          </View>

          {/* Required for Clerk bot protection */}
          <View nativeID="clerk-captcha" />
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedBackground>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, flexGrow: 1 },
  backBtn: { marginBottom: 20, alignSelf: "flex-start" },
  logoRow: { marginBottom: 8 },
  logo: { fontSize: 26, fontWeight: "800" as const, letterSpacing: -0.5 },
  title: { fontSize: 26, fontWeight: "800" as const, letterSpacing: -0.5, marginBottom: 6 },
  subtitle: { fontSize: 14, lineHeight: 20, marginBottom: 28 },
  form: { gap: 4 },
  label: { fontSize: 14, fontWeight: "600" as const, marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15 },
  pwWrap: { position: "relative" },
  pwInput: { paddingRight: 46 },
  eyeBtn: { position: "absolute", right: 14, top: 14 },
  errText: { fontSize: 12, marginTop: 4 },
  btn: { borderRadius: 16, overflow: "hidden" },
  btnInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 16 },
  btnText: { color: "#fff", fontSize: 17, fontWeight: "700" as const },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 20 },
  switchText: { fontSize: 14 },
  linkText: { fontSize: 14, fontWeight: "600" as const },
  link: { alignSelf: "center", marginTop: 14 },
});

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useAuth, useUser } from "@clerk/expo";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { GlassCard } from "@/components/GlassCard";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { isSignedIn, signOut } = useAuth();
  const { user } = useUser();
  const { savedLocation, setSavedLocation, clearSavedLocation, savedItems, recentSearches } = useApp();

  const [editingLocation, setEditingLocation] = useState(false);
  const [country, setCountry] = useState(savedLocation?.country ?? "");
  const [city, setCity] = useState(savedLocation?.city ?? "");
  const [area, setArea] = useState(savedLocation?.area ?? "");

  useEffect(() => {
    if (savedLocation) {
      setCountry(savedLocation.country);
      setCity(savedLocation.city);
      setArea(savedLocation.area ?? "");
    }
  }, [savedLocation]);

  function handleSaveLocation() {
    if (!country.trim() || !city.trim()) return;
    setSavedLocation({ country: country.trim(), city: city.trim(), area: area.trim() || undefined });
    setEditingLocation(false);
  }

  function handleSignOut() {
    if (Platform.OS === "web") {
      signOut().then(() => router.replace("/(tabs)"));
    } else {
      Alert.alert("Sign out", "Are you sure you want to sign out?", [
        { text: "Cancel", style: "cancel" },
        { text: "Sign out", style: "destructive", onPress: () => signOut().then(() => router.replace("/(tabs)")) },
      ]);
    }
  }

  if (!isSignedIn) {
    return (
      <AnimatedBackground>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingTop: isWeb ? 80 : insets.top + 24, paddingBottom: isWeb ? 60 : insets.bottom + 100 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.title, { color: colors.foreground }]}>Account</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Sign in to save your location and sync your items across devices
          </Text>

          <View style={[styles.benefitsCard, { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder }]}>
            {[
              { icon: "location-outline", text: "Save your location — auto-filled every search" },
              { icon: "bookmark-outline", text: "Sync saved store cards across devices" },
              { icon: "time-outline", text: "Keep your search history wherever you go" },
            ].map((b) => (
              <View key={b.icon} style={styles.benefitRow}>
                <View style={[styles.benefitIcon, { backgroundColor: "rgba(34,197,94,0.12)" }]}>
                  <Ionicons name={b.icon as any} size={16} color={colors.primary} />
                </View>
                <Text style={[styles.benefitText, { color: colors.foreground }]}>{b.text}</Text>
              </View>
            ))}
          </View>

          <Pressable onPress={() => router.push("/(auth)/sign-in")} style={styles.btn}>
            <LinearGradient
              colors={["#22c55e", "#16a34a"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.btnInner, { borderRadius: colors.radius }]}
            >
              <Ionicons name="log-in-outline" size={20} color="#fff" />
              <Text style={styles.btnText}>Sign in</Text>
            </LinearGradient>
          </Pressable>

          <Pressable
            onPress={() => router.push("/(auth)/sign-up")}
            style={[styles.outlineBtn, { borderColor: colors.glassBorder, borderRadius: colors.radius }]}
          >
            <Text style={[styles.outlineBtnText, { color: colors.foreground }]}>Create an account</Text>
          </Pressable>

          {/* Guest location section */}
          <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 32 }]}>
            Default Location
          </Text>
          <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
            Save your location locally without an account
          </Text>
          <LocationEditor
            country={country}
            city={city}
            area={area}
            setCountry={setCountry}
            setCity={setCity}
            setArea={setArea}
            savedLocation={savedLocation}
            onSave={handleSaveLocation}
            onClear={clearSavedLocation}
            colors={colors}
          />
        </ScrollView>
      </AnimatedBackground>
    );
  }

  return (
    <AnimatedBackground>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: isWeb ? 80 : insets.top + 24, paddingBottom: isWeb ? 60 : insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatarCircle, { backgroundColor: "rgba(34,197,94,0.2)", borderColor: colors.primary }]}>
            <Text style={[styles.avatarInitial, { color: colors.primary }]}>
              {user?.primaryEmailAddress?.emailAddress?.[0]?.toUpperCase() ?? "?"}
            </Text>
          </View>
          <Text style={[styles.email, { color: colors.foreground }]} numberOfLines={1}>
            {user?.primaryEmailAddress?.emailAddress}
          </Text>
          <Text style={[styles.memberSince, { color: colors.mutedForeground }]}>ShopNear member</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: "Saved Stores", value: savedItems.length },
            { label: "Searches", value: recentSearches.length },
          ].map((stat) => (
            <GlassCard key={stat.label} style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
            </GlassCard>
          ))}
        </View>

        {/* Saved Location */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Default Location</Text>
        <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
          Auto-fills the Search screen whenever you open it
        </Text>

        <LocationEditor
          country={country}
          city={city}
          area={area}
          setCountry={setCountry}
          setCity={setCity}
          setArea={setArea}
          savedLocation={savedLocation}
          onSave={handleSaveLocation}
          onClear={clearSavedLocation}
          colors={colors}
        />

        {/* Sign out */}
        <Pressable
          onPress={handleSignOut}
          style={[styles.signOutBtn, { borderColor: "rgba(239,68,68,0.3)", borderRadius: colors.radius }]}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.destructive} />
          <Text style={[styles.signOutText, { color: colors.destructive }]}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </AnimatedBackground>
  );
}

function LocationEditor({
  country, city, area,
  setCountry, setCity, setArea,
  savedLocation, onSave, onClear, colors,
}: {
  country: string; city: string; area: string;
  setCountry: (v: string) => void;
  setCity: (v: string) => void;
  setArea: (v: string) => void;
  savedLocation: { country: string; city: string; area?: string } | null;
  onSave: () => void;
  onClear: () => void;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  return (
    <GlassCard style={styles.locationCard}>
      {savedLocation ? (
        <>
          <View style={styles.savedLocRow}>
            <View style={[styles.locIconWrap, { backgroundColor: "rgba(34,197,94,0.12)" }]}>
              <Ionicons name="location" size={18} color={colors.primary} />
            </View>
            <View style={styles.locText}>
              <Text style={[styles.locCity, { color: colors.foreground }]}>
                {savedLocation.city}, {savedLocation.country}
              </Text>
              {savedLocation.area && (
                <Text style={[styles.locArea, { color: colors.mutedForeground }]}>{savedLocation.area}</Text>
              )}
            </View>
            <Pressable onPress={onClear} hitSlop={10}>
              <Ionicons name="close-circle" size={20} color={colors.mutedForeground} />
            </Pressable>
          </View>
          <Pressable
            onPress={onClear}
            style={[styles.editLocBtn, { borderColor: colors.glassBorder }]}
          >
            <MaterialCommunityIcons name="pencil-outline" size={14} color={colors.primary} />
            <Text style={[styles.editLocText, { color: colors.primary }]}>Change location</Text>
          </Pressable>
        </>
      ) : (
        <>
          <View style={styles.locFields}>
            <View style={styles.locRow}>
              <TextInput
                style={[styles.locInput, { flex: 1, color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
                value={country}
                onChangeText={setCountry}
                placeholder="Country"
                placeholderTextColor={colors.mutedForeground}
              />
              <TextInput
                style={[styles.locInput, { flex: 1, color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
                value={city}
                onChangeText={setCity}
                placeholder="City"
                placeholderTextColor={colors.mutedForeground}
              />
            </View>
            <TextInput
              style={[styles.locInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
              value={area}
              onChangeText={setArea}
              placeholder="Area / Neighborhood (optional)"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <Pressable
            onPress={onSave}
            disabled={!country.trim() || !city.trim()}
            style={[styles.saveLocBtn, { opacity: country.trim() && city.trim() ? 1 : 0.4 }]}
          >
            <LinearGradient
              colors={["#22c55e", "#16a34a"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.saveLocInner, { borderRadius: 12 }]}
            >
              <Ionicons name="save-outline" size={16} color="#fff" />
              <Text style={styles.saveLocText}>Save location</Text>
            </LinearGradient>
          </Pressable>
        </>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: "800" as const, letterSpacing: -0.5 },
  subtitle: { fontSize: 14, lineHeight: 20, marginBottom: 8 },
  benefitsCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 14,
    marginBottom: 8,
  },
  benefitRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  benefitIcon: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  benefitText: { fontSize: 14, flex: 1, lineHeight: 20 },
  btn: { borderRadius: 16, overflow: "hidden" },
  btnInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 16 },
  btnText: { color: "#fff", fontSize: 17, fontWeight: "700" as const },
  outlineBtn: { borderWidth: 1, paddingVertical: 14, alignItems: "center" },
  outlineBtnText: { fontSize: 16, fontWeight: "600" as const },
  avatarSection: { alignItems: "center", gap: 8, paddingVertical: 16 },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: { fontSize: 32, fontWeight: "700" as const },
  email: { fontSize: 16, fontWeight: "600" as const },
  memberSince: { fontSize: 13 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, alignItems: "center", gap: 4 },
  statValue: { fontSize: 28, fontWeight: "800" as const },
  statLabel: { fontSize: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "700" as const, letterSpacing: -0.3, marginTop: 8 },
  sectionSub: { fontSize: 13, marginBottom: 4 },
  locationCard: { gap: 12 },
  savedLocRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  locIconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  locText: { flex: 1 },
  locCity: { fontSize: 15, fontWeight: "600" as const },
  locArea: { fontSize: 13, marginTop: 2 },
  editLocBtn: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1 },
  editLocText: { fontSize: 13, fontWeight: "500" as const },
  locFields: { gap: 8 },
  locRow: { flexDirection: "row", gap: 8 },
  locInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14 },
  saveLocBtn: { borderRadius: 12, overflow: "hidden" },
  saveLocInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12 },
  saveLocText: { color: "#fff", fontSize: 14, fontWeight: "600" as const },
  signOutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderWidth: 1, paddingVertical: 14, marginTop: 16 },
  signOutText: { fontSize: 15, fontWeight: "600" as const },
});

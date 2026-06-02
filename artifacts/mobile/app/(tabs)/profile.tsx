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
import type { UserMeasurements } from "@/types";

const SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { isSignedIn, signOut } = useAuth();
  const { user } = useUser();
  const {
    savedLocation, setSavedLocation, clearSavedLocation,
    measurements, setMeasurements, clearMeasurements,
    savedItems, recentSearches,
  } = useApp();

  const [editingLocation, setEditingLocation] = useState(false);
  const [country, setCountry] = useState(savedLocation?.country ?? "");
  const [city, setCity] = useState(savedLocation?.city ?? "");
  const [area, setArea] = useState(savedLocation?.area ?? "");

  const [editingMeasurements, setEditingMeasurements] = useState(false);
  const [mAge, setMAge] = useState(measurements?.age ?? "");
  const [mShoeSize, setMShoeSize] = useState(measurements?.shoeSize ?? "");
  const [mShirtSize, setMShirtSize] = useState(measurements?.shirtSize ?? "");
  const [mWaist, setMWaist] = useState(measurements?.waistSize ?? "");
  const [mHeight, setMHeight] = useState(measurements?.height ?? "");

  useEffect(() => {
    if (savedLocation) {
      setCountry(savedLocation.country);
      setCity(savedLocation.city);
      setArea(savedLocation.area ?? "");
    }
  }, [savedLocation]);

  useEffect(() => {
    if (measurements) {
      setMAge(measurements.age ?? "");
      setMShoeSize(measurements.shoeSize ?? "");
      setMShirtSize(measurements.shirtSize ?? "");
      setMWaist(measurements.waistSize ?? "");
      setMHeight(measurements.height ?? "");
    }
  }, [measurements]);

  function handleSaveLocation() {
    if (!country.trim() || !city.trim()) return;
    setSavedLocation({ country: country.trim(), city: city.trim(), area: area.trim() || undefined });
    setEditingLocation(false);
  }

  function handleSaveMeasurements() {
    const m: UserMeasurements = {};
    if (mAge.trim()) m.age = mAge.trim();
    if (mShoeSize.trim()) m.shoeSize = mShoeSize.trim();
    if (mShirtSize.trim()) m.shirtSize = mShirtSize.trim();
    if (mWaist.trim()) m.waistSize = mWaist.trim();
    if (mHeight.trim()) m.height = mHeight.trim();
    setMeasurements(m);
    setEditingMeasurements(false);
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

  const hasMeasurements = measurements && Object.values(measurements).some(Boolean);

  if (!isSignedIn) {
    return (
      <AnimatedBackground>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: isWeb ? 80 : insets.top + 24, paddingBottom: isWeb ? 60 : insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>Account</Text>
          <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
            Sign in to save your preferences across devices
          </Text>

          <View style={[styles.benefitsCard, { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder }]}>
            {[
              { icon: "location-outline", text: "Save your home location — auto-fills every search" },
              { icon: "body-outline", text: "Save your sizes — AI finds clothes & shoes that fit you" },
              { icon: "bookmark-outline", text: "Sync saved stores across devices" },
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
            <LinearGradient colors={["#22c55e", "#16a34a"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.btnInner, { borderRadius: colors.radius }]}>
              <Ionicons name="log-in-outline" size={20} color="#fff" />
              <Text style={styles.btnText}>Sign in</Text>
            </LinearGradient>
          </Pressable>
          <Pressable onPress={() => router.push("/(auth)/sign-up")} style={[styles.outlineBtn, { borderColor: colors.glassBorder, borderRadius: colors.radius }]}>
            <Text style={[styles.outlineBtnText, { color: colors.foreground }]}>Create an account</Text>
          </Pressable>

          <SectionDivider colors={colors} />
          <SectionHeader icon="location-outline" title="Default Location" subtitle="Auto-fills the Search screen" colors={colors} />
          <LocationEditor
            country={country} city={city} area={area}
            setCountry={setCountry} setCity={setCity} setArea={setArea}
            savedLocation={savedLocation} onSave={handleSaveLocation} onClear={clearSavedLocation} colors={colors}
          />

          <SectionDivider colors={colors} />
          <SectionHeader icon="body-outline" title="Your Sizes" subtitle="AI uses this for clothing & shoe searches" colors={colors} />
          <MeasurementsEditor
            editing={editingMeasurements} setEditing={setEditingMeasurements}
            mAge={mAge} setMAge={setMAge}
            mShoeSize={mShoeSize} setMShoeSize={setMShoeSize}
            mShirtSize={mShirtSize} setMShirtSize={setMShirtSize}
            mWaist={mWaist} setMWaist={setMWaist}
            mHeight={mHeight} setMHeight={setMHeight}
            measurements={measurements} hasMeasurements={!!hasMeasurements}
            onSave={handleSaveMeasurements} onClear={clearMeasurements} colors={colors}
          />
        </ScrollView>
      </AnimatedBackground>
    );
  }

  return (
    <AnimatedBackground>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: isWeb ? 80 : insets.top + 24, paddingBottom: isWeb ? 60 : insets.bottom + 100 }]}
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
            { label: "Saved", value: savedItems.length, icon: "bookmark-outline" },
            { label: "Searches", value: recentSearches.length, icon: "search-outline" },
          ].map((stat) => (
            <GlassCard key={stat.label} style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
            </GlassCard>
          ))}
        </View>

        {/* Location */}
        <SectionHeader icon="location-outline" title="Default Location" subtitle="Auto-fills every search" colors={colors} />
        <LocationEditor
          country={country} city={city} area={area}
          setCountry={setCountry} setCity={setCity} setArea={setArea}
          savedLocation={savedLocation} onSave={handleSaveLocation} onClear={clearSavedLocation} colors={colors}
        />

        {/* Measurements */}
        <SectionDivider colors={colors} />
        <SectionHeader icon="body-outline" title="Your Sizes" subtitle="Used to find clothes & shoes in your size" colors={colors} />
        {hasMeasurements && !editingMeasurements && (
          <View style={[styles.measSummary, { backgroundColor: "rgba(34,197,94,0.06)", borderColor: "rgba(34,197,94,0.2)" }]}>
            {[
              measurements.age && { label: "Age", value: measurements.age },
              measurements.height && { label: "Height", value: measurements.height },
              measurements.shirtSize && { label: "Shirt", value: measurements.shirtSize },
              measurements.shoeSize && { label: "Shoe", value: measurements.shoeSize },
              measurements.waistSize && { label: "Waist", value: measurements.waistSize },
            ].filter(Boolean).map((item: any) => (
              <View key={item.label} style={styles.measChip}>
                <Text style={[styles.measChipLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                <Text style={[styles.measChipValue, { color: colors.primary }]}>{item.value}</Text>
              </View>
            ))}
            <Pressable onPress={() => setEditingMeasurements(true)} style={styles.editMeasBtn}>
              <MaterialCommunityIcons name="pencil-outline" size={13} color={colors.primary} />
              <Text style={[styles.editMeasText, { color: colors.primary }]}>Edit</Text>
            </Pressable>
          </View>
        )}
        {(!hasMeasurements || editingMeasurements) && (
          <MeasurementsEditor
            editing={editingMeasurements} setEditing={setEditingMeasurements}
            mAge={mAge} setMAge={setMAge}
            mShoeSize={mShoeSize} setMShoeSize={setMShoeSize}
            mShirtSize={mShirtSize} setMShirtSize={setMShirtSize}
            mWaist={mWaist} setMWaist={setMWaist}
            mHeight={mHeight} setMHeight={setMHeight}
            measurements={measurements} hasMeasurements={!!hasMeasurements}
            onSave={handleSaveMeasurements} onClear={clearMeasurements} colors={colors}
          />
        )}

        {/* Sign out */}
        <Pressable onPress={handleSignOut} style={[styles.signOutBtn, { borderColor: "rgba(239,68,68,0.3)", borderRadius: colors.radius }]}>
          <Ionicons name="log-out-outline" size={18} color={colors.destructive} />
          <Text style={[styles.signOutText, { color: colors.destructive }]}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </AnimatedBackground>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionDivider({ colors }: { colors: any }) {
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />;
}

function SectionHeader({ icon, title, subtitle, colors }: { icon: string; title: string; subtitle: string; colors: any }) {
  return (
    <View style={styles.sectionHead}>
      <View style={[styles.sectionIconWrap, { backgroundColor: "rgba(34,197,94,0.1)" }]}>
        <Ionicons name={icon as any} size={16} color={colors.primary} />
      </View>
      <View>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>{subtitle}</Text>
      </View>
    </View>
  );
}

function LocationEditor({ country, city, area, setCountry, setCity, setArea, savedLocation, onSave, onClear, colors }: any) {
  if (savedLocation) {
    return (
      <GlassCard style={styles.locCard}>
        <View style={styles.savedLocRow}>
          <View style={[styles.locIconWrap, { backgroundColor: "rgba(34,197,94,0.12)" }]}>
            <Ionicons name="location" size={18} color={colors.primary} />
          </View>
          <View style={styles.locTextWrap}>
            <Text style={[styles.locCity, { color: colors.foreground }]}>{savedLocation.city}, {savedLocation.country}</Text>
            {savedLocation.area && <Text style={[styles.locArea, { color: colors.mutedForeground }]}>{savedLocation.area}</Text>}
          </View>
          <Pressable onPress={onClear} hitSlop={10}>
            <Ionicons name="close-circle" size={20} color={colors.mutedForeground} />
          </Pressable>
        </View>
      </GlassCard>
    );
  }
  return (
    <GlassCard style={styles.locCard}>
      <View style={styles.locFields}>
        <View style={styles.locRow}>
          <TextInput style={[styles.locInput, { flex: 1, color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]} value={country} onChangeText={setCountry} placeholder="Country" placeholderTextColor={colors.mutedForeground} />
          <TextInput style={[styles.locInput, { flex: 1, color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]} value={city} onChangeText={setCity} placeholder="City" placeholderTextColor={colors.mutedForeground} />
        </View>
        <TextInput style={[styles.locInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]} value={area} onChangeText={setArea} placeholder="Area / Neighborhood (optional)" placeholderTextColor={colors.mutedForeground} />
      </View>
      <Pressable onPress={onSave} disabled={!country.trim() || !city.trim()} style={[styles.saveBtn, { opacity: country.trim() && city.trim() ? 1 : 0.4 }]}>
        <LinearGradient colors={["#22c55e", "#16a34a"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.saveBtnInner, { borderRadius: 12 }]}>
          <Ionicons name="save-outline" size={15} color="#fff" />
          <Text style={styles.saveBtnText}>Save location</Text>
        </LinearGradient>
      </Pressable>
    </GlassCard>
  );
}

function MeasurementsEditor({ mAge, setMAge, mShoeSize, setMShoeSize, mShirtSize, setMShirtSize, mWaist, setMWaist, mHeight, setMHeight, onSave, onClear, hasMeasurements, colors }: any) {
  return (
    <GlassCard style={styles.measCard}>
      <Text style={[styles.measNote, { color: colors.mutedForeground }]}>
        Saved sizes are only used locally — AI uses them to filter clothing and shoe searches to your exact fit.
      </Text>

      <View style={styles.measFields}>
        <View style={styles.measRow}>
          <MeasInput label="Age" value={mAge} onChangeText={setMAge} placeholder="e.g. 25" keyboardType="numeric" colors={colors} />
          <MeasInput label="Height" value={mHeight} onChangeText={setMHeight} placeholder="e.g. 180cm" colors={colors} />
        </View>
        <View style={styles.measRow}>
          <MeasInput label="Shoe size" value={mShoeSize} onChangeText={setMShoeSize} placeholder="e.g. US 10" colors={colors} />
          <MeasInput label="Waist" value={mWaist} onChangeText={setMWaist} placeholder='e.g. 32"' colors={colors} />
        </View>

        <Text style={[styles.measLabel, { color: colors.foreground }]}>Shirt / Top size</Text>
        <View style={styles.shirtSizes}>
          {SHIRT_SIZES.map((s) => (
            <Pressable key={s} onPress={() => setMShirtSize(s)} style={[styles.shirtChip, { borderColor: mShirtSize === s ? colors.primary : colors.border, backgroundColor: mShirtSize === s ? "rgba(34,197,94,0.15)" : colors.glassBackground }]}>
              <Text style={[styles.shirtChipText, { color: mShirtSize === s ? colors.primary : colors.mutedForeground }]}>{s}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.measActions}>
        <Pressable onPress={onSave} style={styles.saveBtn}>
          <LinearGradient colors={["#22c55e", "#16a34a"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.saveBtnInner, { borderRadius: 12 }]}>
            <Ionicons name="checkmark" size={15} color="#fff" />
            <Text style={styles.saveBtnText}>Save sizes</Text>
          </LinearGradient>
        </Pressable>
        {hasMeasurements && (
          <Pressable onPress={onClear} style={[styles.clearBtn, { borderColor: colors.border }]}>
            <Text style={[styles.clearBtnText, { color: colors.mutedForeground }]}>Clear</Text>
          </Pressable>
        )}
      </View>
    </GlassCard>
  );
}

function MeasInput({ label, value, onChangeText, placeholder, keyboardType, colors }: any) {
  return (
    <View style={styles.measInputWrap}>
      <Text style={[styles.measLabel, { color: colors.foreground }]}>{label}</Text>
      <TextInput
        style={[styles.measInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        keyboardType={keyboardType ?? "default"}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 14 },
  pageTitle: { fontSize: 28, fontWeight: "800" as const, letterSpacing: -0.5 },
  pageSubtitle: { fontSize: 14, lineHeight: 20 },
  benefitsCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  benefitRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  benefitIcon: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  benefitText: { fontSize: 14, flex: 1, lineHeight: 20 },
  btn: { borderRadius: 16, overflow: "hidden" },
  btnInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 16 },
  btnText: { color: "#fff", fontSize: 17, fontWeight: "700" as const },
  outlineBtn: { borderWidth: 1, paddingVertical: 14, alignItems: "center" },
  outlineBtnText: { fontSize: 16, fontWeight: "600" as const },
  divider: { height: 1, marginVertical: 4 },
  sectionHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  sectionIconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 16, fontWeight: "700" as const },
  sectionSub: { fontSize: 12, marginTop: 1 },
  avatarSection: { alignItems: "center", gap: 8, paddingVertical: 16 },
  avatarCircle: { width: 76, height: 76, borderRadius: 38, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  avatarInitial: { fontSize: 32, fontWeight: "700" as const },
  email: { fontSize: 16, fontWeight: "600" as const },
  memberSince: { fontSize: 13 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, alignItems: "center", gap: 4 },
  statValue: { fontSize: 28, fontWeight: "800" as const },
  statLabel: { fontSize: 12 },
  locCard: { gap: 12 },
  savedLocRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  locIconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  locTextWrap: { flex: 1 },
  locCity: { fontSize: 15, fontWeight: "600" as const },
  locArea: { fontSize: 13, marginTop: 2 },
  locFields: { gap: 8 },
  locRow: { flexDirection: "row", gap: 8 },
  locInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14 },
  saveBtn: { borderRadius: 12, overflow: "hidden" },
  saveBtnInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12 },
  saveBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" as const },
  measSummary: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 12, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  measChip: { alignItems: "center", minWidth: 52 },
  measChipLabel: { fontSize: 10, marginBottom: 2 },
  measChipValue: { fontSize: 14, fontWeight: "700" as const },
  editMeasBtn: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: "auto" as any },
  editMeasText: { fontSize: 12, fontWeight: "600" as const },
  measCard: { gap: 14 },
  measNote: { fontSize: 12, lineHeight: 17 },
  measFields: { gap: 12 },
  measRow: { flexDirection: "row", gap: 10 },
  measInputWrap: { flex: 1 },
  measLabel: { fontSize: 13, fontWeight: "600" as const, marginBottom: 5 },
  measInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  shirtSizes: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  shirtChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  shirtChipText: { fontSize: 13, fontWeight: "600" as const },
  measActions: { flexDirection: "row", gap: 10 },
  clearBtn: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, borderWidth: 1, justifyContent: "center" },
  clearBtnText: { fontSize: 14 },
  signOutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderWidth: 1, paddingVertical: 14, marginTop: 4 },
  signOutText: { fontSize: 15, fontWeight: "600" as const },
});

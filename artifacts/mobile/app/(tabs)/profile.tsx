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
import { Ionicons } from "@expo/vector-icons";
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
      Alert.alert("Sign out", "Are you sure?", [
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
          <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>
            Sign in to save your preferences across devices
          </Text>

          <View style={[styles.benefitsCard, { backgroundColor: colors.glassBackground, borderColor: colors.glassBorder }]}>
            {[
              { icon: "location-outline", text: "Save your home location — auto-fills every search" },
              { icon: "body-outline", text: "Save your sizes — AI finds clothes & shoes in your fit" },
              { icon: "bookmark-outline", text: "Sync saved stores across devices" },
            ].map((b) => (
              <View key={b.icon} style={styles.benefitRow}>
                <Ionicons name={b.icon as any} size={18} color={colors.mutedForeground} />
                <Text style={[styles.benefitText, { color: colors.foreground }]}>{b.text}</Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={() => router.push("/(auth)/sign-in")}
            style={[styles.btn, { backgroundColor: colors.foreground }]}
          >
            <Text style={[styles.btnText, { color: colors.background }]}>Sign in</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/(auth)/sign-up")}
            style={[styles.outlineBtn, { borderColor: colors.border }]}
          >
            <Text style={[styles.outlineBtnText, { color: colors.foreground }]}>Create an account</Text>
          </Pressable>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <SectionHead icon="location-outline" title="Default Location" sub="Auto-fills the Search screen" colors={colors} />
          <LocationEditor
            country={country} city={city} area={area}
            setCountry={setCountry} setCity={setCity} setArea={setArea}
            savedLocation={savedLocation} onSave={handleSaveLocation} onClear={clearSavedLocation} colors={colors}
          />

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <SectionHead icon="body-outline" title="Your Sizes" sub="AI uses this for clothing & shoe searches" colors={colors} />
          <MeasurementsEditor
            mAge={mAge} setMAge={setMAge}
            mShoeSize={mShoeSize} setMShoeSize={setMShoeSize}
            mShirtSize={mShirtSize} setMShirtSize={setMShirtSize}
            mWaist={mWaist} setMWaist={setMWaist}
            mHeight={mHeight} setMHeight={setMHeight}
            hasMeasurements={!!hasMeasurements}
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
          <View style={[styles.avatarCircle, { backgroundColor: colors.glassBackground, borderColor: colors.border }]}>
            <Text style={[styles.avatarInitial, { color: colors.foreground }]}>
              {user?.primaryEmailAddress?.emailAddress?.[0]?.toUpperCase() ?? "?"}
            </Text>
          </View>
          <Text style={[styles.email, { color: colors.foreground }]} numberOfLines={1}>
            {user?.primaryEmailAddress?.emailAddress}
          </Text>
          <View style={[styles.memberBadge, { backgroundColor: "rgba(34,197,94,0.1)", borderColor: "rgba(34,197,94,0.2)" }]}>
            <Text style={[styles.memberText, { color: colors.primary }]}>ShopNear member</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: "Saved", value: savedItems.length },
            { label: "Searches", value: recentSearches.length },
          ].map((stat) => (
            <GlassCard key={stat.label} style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.foreground }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
            </GlassCard>
          ))}
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <SectionHead icon="location-outline" title="Default Location" sub="Auto-fills every search" colors={colors} />
        <LocationEditor
          country={country} city={city} area={area}
          setCountry={setCountry} setCity={setCity} setArea={setArea}
          savedLocation={savedLocation} onSave={handleSaveLocation} onClear={clearSavedLocation} colors={colors}
        />

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <SectionHead icon="body-outline" title="Your Sizes" sub="Used to find clothes & shoes in your fit" colors={colors} />
        {hasMeasurements && !editingMeasurements ? (
          <GlassCard style={styles.measSummaryCard}>
            <View style={styles.measChips}>
              {[
                measurements.age && { label: "Age", value: measurements.age },
                measurements.height && { label: "Height", value: measurements.height },
                measurements.shirtSize && { label: "Shirt", value: measurements.shirtSize },
                measurements.shoeSize && { label: "Shoe", value: measurements.shoeSize },
                measurements.waistSize && { label: "Waist", value: measurements.waistSize },
              ].filter(Boolean).map((item: any) => (
                <View key={item.label} style={[styles.measChip, { backgroundColor: colors.glassBackground, borderColor: colors.border }]}>
                  <Text style={[styles.measChipLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                  <Text style={[styles.measChipValue, { color: colors.foreground }]}>{item.value}</Text>
                </View>
              ))}
            </View>
            <Pressable onPress={() => setEditingMeasurements(true)} style={[styles.editBtn, { borderColor: colors.border }]}>
              <Ionicons name="create-outline" size={14} color={colors.mutedForeground} />
              <Text style={[styles.editBtnText, { color: colors.mutedForeground }]}>Edit sizes</Text>
            </Pressable>
          </GlassCard>
        ) : (
          <MeasurementsEditor
            mAge={mAge} setMAge={setMAge}
            mShoeSize={mShoeSize} setMShoeSize={setMShoeSize}
            mShirtSize={mShirtSize} setMShirtSize={setMShirtSize}
            mWaist={mWaist} setMWaist={setMWaist}
            mHeight={mHeight} setMHeight={setMHeight}
            hasMeasurements={!!hasMeasurements}
            onSave={handleSaveMeasurements} onClear={clearMeasurements} colors={colors}
          />
        )}

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <Pressable onPress={handleSignOut} style={[styles.signOutBtn, { borderColor: "rgba(239,68,68,0.25)" }]}>
          <Ionicons name="log-out-outline" size={17} color={colors.destructive} />
          <Text style={[styles.signOutText, { color: colors.destructive }]}>Sign out</Text>
        </Pressable>

        <Pressable onPress={() => router.push("/settings")} style={styles.settingsLink}>
          <Ionicons name="settings-outline" size={13} color={colors.mutedForeground} />
          <Text style={[styles.settingsLinkText, { color: colors.mutedForeground }]}>App Settings</Text>
        </Pressable>
      </ScrollView>
    </AnimatedBackground>
  );
}

function SectionHead({ icon, title, sub, colors }: any) {
  return (
    <View style={styles.sectionHead}>
      <Ionicons name={icon} size={16} color={colors.mutedForeground} />
      <View>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>{sub}</Text>
      </View>
    </View>
  );
}

function LocationEditor({ country, city, area, setCountry, setCity, setArea, savedLocation, onSave, onClear, colors }: any) {
  if (savedLocation) {
    return (
      <GlassCard style={styles.locCard}>
        <View style={styles.savedLocRow}>
          <Ionicons name="location" size={18} color={colors.primary} />
          <View style={{ flex: 1 }}>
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
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TextInput style={[styles.locInput, { flex: 1, color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]} value={country} onChangeText={setCountry} placeholder="Country" placeholderTextColor={colors.mutedForeground} />
          <TextInput style={[styles.locInput, { flex: 1, color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]} value={city} onChangeText={setCity} placeholder="City" placeholderTextColor={colors.mutedForeground} />
        </View>
        <TextInput style={[styles.locInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]} value={area} onChangeText={setArea} placeholder="Area / Neighborhood (optional)" placeholderTextColor={colors.mutedForeground} />
      </View>
      <Pressable
        onPress={onSave}
        disabled={!country.trim() || !city.trim()}
        style={[styles.saveBtn, { backgroundColor: colors.foreground, opacity: country.trim() && city.trim() ? 1 : 0.35 }]}
      >
        <Text style={[styles.saveBtnText, { color: colors.background }]}>Save location</Text>
      </Pressable>
    </GlassCard>
  );
}

function MeasurementsEditor({ mAge, setMAge, mShoeSize, setMShoeSize, mShirtSize, setMShirtSize, mWaist, setMWaist, mHeight, setMHeight, onSave, onClear, hasMeasurements, colors }: any) {
  return (
    <GlassCard style={styles.measCard}>
      <Text style={[styles.measNote, { color: colors.mutedForeground }]}>
        Stored locally. AI uses your sizes to filter clothing and shoe searches.
      </Text>
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <MeasInput label="Age" value={mAge} onChange={setMAge} placeholder="e.g. 25" keyboardType="numeric" colors={colors} />
          <MeasInput label="Height" value={mHeight} onChange={setMHeight} placeholder="e.g. 180cm" colors={colors} />
        </View>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <MeasInput label="Shoe size" value={mShoeSize} onChange={setMShoeSize} placeholder="e.g. US 10" colors={colors} />
          <MeasInput label='Waist' value={mWaist} onChange={setMWaist} placeholder='e.g. 32"' colors={colors} />
        </View>
        <Text style={[styles.measFieldLabel, { color: colors.foreground }]}>Shirt / Top size</Text>
        <View style={styles.shirtRow}>
          {SHIRT_SIZES.map((s) => (
            <Pressable
              key={s}
              onPress={() => setMShirtSize(s)}
              style={[
                styles.shirtChip,
                {
                  borderColor: mShirtSize === s ? colors.foreground : colors.border,
                  backgroundColor: mShirtSize === s ? "rgba(255,255,255,0.12)" : colors.glassBackground,
                },
              ]}
            >
              <Text style={[styles.shirtChipText, { color: mShirtSize === s ? colors.foreground : colors.mutedForeground }]}>{s}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={styles.measActions}>
        <Pressable onPress={onSave} style={[styles.saveBtn, { flex: 1, backgroundColor: colors.foreground }]}>
          <Text style={[styles.saveBtnText, { color: colors.background }]}>Save sizes</Text>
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

function MeasInput({ label, value, onChange, placeholder, keyboardType, colors }: any) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[styles.measFieldLabel, { color: colors.foreground }]}>{label}</Text>
      <TextInput
        style={[styles.measInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border }]}
        value={value}
        onChangeText={onChange}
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
  pageSub: { fontSize: 14, lineHeight: 20 },
  benefitsCard: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 14 },
  benefitRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  benefitText: { fontSize: 14, flex: 1, lineHeight: 20 },
  btn: { borderRadius: 14, paddingVertical: 16, alignItems: "center" },
  btnText: { fontSize: 17, fontWeight: "700" as const },
  outlineBtn: { borderWidth: 1, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  outlineBtnText: { fontSize: 16, fontWeight: "600" as const },
  divider: { height: 1, marginVertical: 6 },
  sectionHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: "700" as const },
  sectionSub: { fontSize: 12, marginTop: 1 },
  avatarSection: { alignItems: "center", gap: 8, paddingVertical: 12 },
  avatarCircle: { width: 72, height: 72, borderRadius: 36, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  avatarInitial: { fontSize: 28, fontWeight: "700" as const },
  email: { fontSize: 15, fontWeight: "600" as const },
  memberBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  memberText: { fontSize: 12, fontWeight: "600" as const },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, alignItems: "center", gap: 4 },
  statValue: { fontSize: 28, fontWeight: "800" as const },
  statLabel: { fontSize: 12 },
  locCard: { gap: 12 },
  savedLocRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  locCity: { fontSize: 15, fontWeight: "600" as const },
  locArea: { fontSize: 13, marginTop: 2 },
  locInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14 },
  saveBtn: { borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  saveBtnText: { fontSize: 14, fontWeight: "600" as const },
  measSummaryCard: { gap: 12 },
  measChips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  measChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, alignItems: "center", gap: 2 },
  measChipLabel: { fontSize: 10 },
  measChipValue: { fontSize: 14, fontWeight: "700" as const },
  editBtn: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1 },
  editBtnText: { fontSize: 13 },
  measCard: { gap: 14 },
  measNote: { fontSize: 12, lineHeight: 17 },
  measFieldLabel: { fontSize: 13, fontWeight: "600" as const, marginBottom: 5 },
  measInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  shirtRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  shirtChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  shirtChipText: { fontSize: 13, fontWeight: "600" as const },
  measActions: { flexDirection: "row", gap: 10 },
  clearBtn: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
  clearBtnText: { fontSize: 14 },
  signOutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderWidth: 1, borderRadius: 14, paddingVertical: 14 },
  signOutText: { fontSize: 15, fontWeight: "600" as const },
  settingsLink: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, opacity: 0.45, paddingVertical: 6 },
  settingsLinkText: { fontSize: 12 },
});

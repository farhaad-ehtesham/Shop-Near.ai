import React, { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  ViewStyle,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface SearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  onSubmit?: () => void;
  onClear?: () => void;
  autoFocus?: boolean;
  multiline?: boolean;
  editable?: boolean;
}

export function SearchInput({
  value,
  onChangeText,
  placeholder,
  iconName = "search",
  style,
  onSubmit,
  onClear,
  autoFocus,
  multiline,
  editable = true,
}: SearchInputProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.glassBackground,
          borderColor: focused ? colors.primary : colors.border,
          borderRadius: colors.radius / 1.5,
        },
        style,
      ]}
    >
      <Ionicons
        name={iconName}
        size={17}
        color={focused ? colors.primary : colors.mutedForeground}
      />
      <TextInput
        style={[styles.input, { color: colors.foreground }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSubmitEditing={onSubmit}
        autoFocus={autoFocus}
        multiline={multiline}
        returnKeyType="search"
        editable={editable}
      />
      {value.length > 0 && onClear && (
        <Pressable onPress={onClear} hitSlop={8}>
          <Ionicons name="close-circle" size={17} color={colors.mutedForeground} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },
});

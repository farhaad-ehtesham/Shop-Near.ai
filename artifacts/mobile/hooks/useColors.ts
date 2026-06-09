import { useColorScheme } from "react-native";
import colors from "@/constants/colors";
import { useThemeContext } from "@/context/ThemeContext";

/**
 * Returns the design tokens for the active color scheme.
 *
 * Respects the user's in-app theme preference (light / dark / system).
 * When set to "system" it follows the device's appearance setting.
 */
export function useColors() {
  const scheme = useColorScheme();
  const { theme } = useThemeContext();

  const effective = theme === "system" ? (scheme ?? "dark") : theme;
  const palette = effective === "light" ? colors.light : colors.dark;
  return { ...palette, radius: colors.radius };
}

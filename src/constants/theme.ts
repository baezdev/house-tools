import { Platform } from "react-native";

export const Colors = {
  bg: "#FFF8F5",
  primary: "#003527",
  secondary: "#2B6954",
  ripple: "#B0F0D6",
  text_secondary: "#95D3BA",
  white: "#FFFFFF",
  border: "#EAE1DA",
  text_disabled: "#5D5F5E",
  accent_bg: "#ffdcc3",
  accent: "#ff9939",
};

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  two_max: 12,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Fonts = {
  regular: "Manrope_400Regular",
  medium: "Manrope_500Medium",
  semiBold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
};

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;

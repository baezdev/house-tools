import { Colors, Fonts, Spacing } from "@/constants/theme";
import { Pressable, StyleSheet, Text } from "react-native";

interface Props {
  onpress: () => void;
  isActive: boolean;
  label: string;
}

export function ListTab({ isActive, label, onpress }: Props) {
  return (
    <Pressable
      onPress={onpress}
      style={[
        styles.tab,
        {
          borderBottomColor: isActive ? Colors.secondary : Colors.border,
        },
      ]}
    >
      <Text
        style={[
          styles.tab_text,
          { color: isActive ? Colors.primary : "#5D5F5E" },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: {
    flex: 1,
    borderBottomWidth: 3,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.one,
    paddingVertical: Spacing.two,
  },
  tab_text: {
    fontSize: 16,
    fontFamily: Fonts.semiBold,
    textAlign: "center",
  },
});

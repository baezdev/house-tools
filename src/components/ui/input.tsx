import { Colors, Fonts, Spacing } from "@/constants/theme";
import { LucideIcon } from "lucide-react-native";
import { StyleSheet, Text, TextInput, View } from "react-native";

interface Props {
  icon: LucideIcon;
  value: string;
  changeText: (text: string) => void;
  error?: string | null;
  placeholder: string;
  keyboard?: "numeric" | "default";
  bgColor?: "white" | "bg";
}

export function Input({
  icon: Icon,
  changeText,
  error,
  value,
  placeholder,
  bgColor = "bg",
  keyboard = "default",
}: Props) {
  return (
    <View>
      <View
        style={[
          styles.input,
          {
            borderColor: !error ? Colors.border : "#93000A",
            backgroundColor: bgColor === "bg" ? Colors.bg : Colors.white,
          },
        ]}
      >
        <Icon size={24} color={Colors.primary} />
        <TextInput
          placeholder={placeholder}
          style={styles.text_input}
          keyboardType={keyboard}
          value={value}
          onChangeText={changeText}
        />
      </View>
      <Text
        style={[
          styles.input_error,
          { color: !error ? "transparent" : "#93000A" },
        ]}
      >
        {error}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  text_input: {
    flex: 1,
    fontFamily: Fonts.medium,
    width: "100%",
    fontSize: 16,
  },
  input_error: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    marginLeft: 18,
    marginTop: 1,
  },
});

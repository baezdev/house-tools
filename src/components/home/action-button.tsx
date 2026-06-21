import { Colors, Fonts, Spacing } from "@/constants/theme";
import { type LucideIcon } from "lucide-react-native";
import {
  type GestureResponderEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface Props {
  press: (event: GestureResponderEvent) => void;
  icon: LucideIcon;
  label: string;
}

export function ActionButton({ press, icon: Icon, label }: Props) {
  return (
    <Pressable style={styles.action_button} onPress={press}>
      <View style={styles.action_icon}>
        <Icon size={20} color={Colors.primary} />
      </View>
      <Text style={styles.action_text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action_button: {
    backgroundColor: Colors.white,
    padding: Spacing.two,
    borderRadius: 12,
    borderColor: Colors.border,
    borderWidth: 1,
    flex: 1,
    alignItems: "center",
    textAlign: "center",
    justifyContent: "center",
  },
  action_icon: {
    backgroundColor: "#F0E6E0",
    padding: Spacing.two,
    borderRadius: 9999,
    width: 40,
    height: 40,
    marginHorizontal: "auto",
    justifyContent: "center",
    alignItems: "center",
  },
  action_text: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    marginTop: Spacing.two,
    textAlign: "center",
  },
});

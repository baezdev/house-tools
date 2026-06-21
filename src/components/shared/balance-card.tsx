import { Colors, Fonts, Spacing } from "@/constants/theme";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

interface Props {
  title: string;
  value: number;
}

export function BalanceCard({ title, value }: Props) {
  return (
    <Animated.View entering={FadeInUp.duration(200)}>
      <LinearGradient
        colors={[Colors.primary, "#064E3B"]}
        end={{ x: 0.8, y: -0.4 }}
        style={styles.balance_card}
      >
        <Text style={styles.balance_card_text}>{title}</Text>
        <Animated.Text
          key={value}
          entering={FadeInUp.duration(200)}
          style={styles.balance_total}
        >
          ${value.toFixed(2)}
        </Animated.Text>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  balance_card: {
    backgroundColor: Colors.primary,
    borderRadius: 18,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.five,
    paddingHorizontal: Spacing.four,
  },
  balance_card_text: {
    color: Colors.text_secondary,
    textTransform: "uppercase",
    fontSize: 16,
    letterSpacing: 1,
    fontFamily: Fonts.semiBold,
    marginBottom: Spacing.one,
  },
  balance_total: {
    color: Colors.white,
    fontSize: 36,
    fontFamily: Fonts.bold,
  },
});

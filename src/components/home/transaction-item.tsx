import { Colors, Fonts } from "@/constants/theme";
import { RecentMovement } from "@/db/types";
import { formatDate } from "@/utils";
import { ArrowUpFromDot, ArrowDown } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  movement: RecentMovement;
  isLast: boolean;
};
export function TransactionItem({ movement, isLast }: Props) {
  return (
    <View style={[styles.row, !isLast && styles.border]}>
      <View style={styles.left}>
        <View style={styles.iconCircle}>
          {movement.type === "income" ? (
            <ArrowUpFromDot size={20} color="#6A3700" />
          ) : (
            <ArrowDown size={20} color="#D32F2F" />
          )}
        </View>
        <View>
          <Text style={styles.description}>{movement.description}</Text>
          <Text style={styles.date}>{formatDate(new Date(movement.date))}</Text>
        </View>
      </View>
      <Text
        style={[
          styles.amount,
          movement.type === "income" ? styles.income : styles.expense,
        ]}
      >
        {movement.type === "expense" ? "-" : "+"}${movement.amount}
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
  },
  border: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  left: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: Colors.bg,
    justifyContent: "center",
    alignItems: "center",
  },
  description: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    marginBottom: 3,
  },
  date: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: "#404944",
  },
  amount: {
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  income: { color: Colors.secondary },
  expense: { color: "#D32F2F" },
});

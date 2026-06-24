import { Colors, Fonts, Spacing } from "@/constants/theme";
import type { Debt } from "@/db/types";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";

const STATUS_ES: Record<Debt["status"], string> = {
  active: "Activa",
  paid: "Pagada",
};

interface Props {
  debt: Debt;
  onPay: (debtId: number) => void;
}

export function DebtCard({ debt, onPay }: Props) {
  const paidTotal = debt.paid_total ?? 0;
  const remaining = Math.max(debt.total_amount - paidTotal, 0);
  const progress =
    debt.total_amount > 0
      ? Math.min((paidTotal / debt.total_amount) * 100, 100)
      : 0;

  return (
    <View style={styles.card}>
      {/* Header: descripción + badge de estado */}
      <View style={styles.header}>
        <Text style={styles.description}>{debt.description}</Text>
        <View style={styles.status_badge}>
          <Text
            style={[
              styles.status_text,
              {
                color:
                  debt.status === "active"
                    ? Colors.accent
                    : Colors.secondary,
              },
            ]}
          >
            {STATUS_ES[debt.status]}
          </Text>
        </View>
      </View>

      {/* Barra de progreso */}
      <View style={styles.progress_section}>
        <View style={styles.progress_header}>
          <Text style={styles.progress_label}>Progreso de pago</Text>
          <Text style={styles.progress_percent}>{progress.toFixed(0)}%</Text>
        </View>
        <View style={styles.progress_track}>
          <LinearGradient
            colors={[Colors.primary, Colors.secondary]}
            style={[styles.progress_fill, { width: `${progress}%` }]}
          />
        </View>
      </View>

      {/* Footer: monto restante + botón abonar */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.footer_label}>Monto restante</Text>
          <Text style={styles.footer_amount}>${remaining.toFixed(2)}</Text>
        </View>
        <Pressable style={styles.pay_button} onPress={() => onPay(debt.id)}>
          <Text style={styles.pay_button_text}>Abonar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two_max,
    marginBottom: Spacing.two_max,
    borderRadius: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  description: {
    fontFamily: Fonts.bold,
    fontSize: 20,
  },
  status_badge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: 6,
  },
  status_text: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    textTransform: "uppercase",
  },
  progress_section: {
    marginTop: Spacing.two,
  },
  progress_header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  progress_label: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.text_disabled,
    marginBottom: Spacing.half,
  },
  progress_percent: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  progress_track: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
  },
  progress_fill: {
    height: "100%",
    borderRadius: 4,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Spacing.two_max,
  },
  footer_label: {
    fontFamily: Fonts.medium,
    fontSize: 14,
    color: Colors.text_disabled,
  },
  footer_amount: {
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  pay_button: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    backgroundColor: Colors.border,
    borderRadius: 8,
  },
  pay_button_text: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.primary,
  },
});

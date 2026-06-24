import { BalanceCard } from "@/components/shared/balance-card";
import { DebtCard } from "@/components/shared/debt-card";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Input } from "@/components/ui/input";
import { Colors, Fonts, Spacing } from "@/constants/theme";
import { useDebts } from "@/hooks/useDebts";
import { useForm } from "@/hooks/useForm";
import {
  BadgeDollarSign,
  BadgePlus,
  Calendar,
  Notebook,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const validateDate = (value: string) => {
  const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return "Fecha inválida";

  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);

  if (month < 1 || month > 12) return "Mes inválido";

  const daysInMonth = new Date(year, month, 0).getDate();
  if (day < 1 || day > daysInMonth) return "Día inválido para ese mes";

  return null; // fecha válida
};

export default function Debts() {
  const {
    totalPending,
    add,
    makePayment,
    loadDebts,
    loadTotalPending,
    debts,
  } = useDebts();
  const { formValues, errors, handleChange, resetForm, validate } = useForm(
    {
      description: "",
      total_amount: "",
      due_date: "",
      installments_total: "",
      reminder_day: "",
    },
    {
      description: (value) =>
        !value.trim() ? "La descripción es obligatoria" : null,
      total_amount: (value) => {
        const toNumber = Number(value);
        return !value || isNaN(toNumber) || toNumber <= 0
          ? "Ingresá un monto válido"
          : null;
      },
      due_date: (value) => {
        if (!value) return null; // opcional

        return validateDate(value);
      },
      installments_total: (value) => {
        if (!value) return null; // opcional

        const toNumber = Number(value);
        return !value || isNaN(toNumber) || toNumber <= 0
          ? "Cantidad inválida"
          : null;
      },
      reminder_day: (value) => {
        if (!value) return null;

        return validateDate(value);
      },
    },
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInstallments, setIsInstallments] = useState(false);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentDebtId, setPaymentDebtId] = useState<number | null>(null);

  const paymentForm = useForm(
    { amount: "", notes: "" },
    {
      amount: (value) => {
        const num = Number(value);
        return !value || isNaN(num) || num <= 0
          ? "Ingresá un monto válido"
          : null;
      },
    },
  );

  const addDebt = async () => {
    if (!validate()) {
      return;
    }

    try {
      await add({
        description: formValues.description,
        total_amount: Number(formValues.total_amount),
        due_date: formValues.due_date || null,
        installment_amount: formValues.installment_amount
          ? Number(formValues.installment_amount)
          : null,
        installments_total: formValues.installment_amount
          ? Number(calculateCuota())
          : null,
        reminder_day: formValues.reminder_day
          ? Number(formValues.reminder_day)
          : null,
      });
      await loadDebts("active");
      await loadTotalPending();

      resetForm();
      setIsModalOpen(false);
    } catch (err) {
      console.log(err);
    }
  };

  const handlePayment = async () => {
    if (!paymentDebtId || !paymentForm.validate()) return;

    try {
      await makePayment(
        paymentDebtId,
        Number(paymentForm.formValues.amount),
        paymentForm.formValues.notes || null,
      );
      paymentForm.resetForm();
      setIsPaymentModalOpen(false);
      setPaymentDebtId(null);
    } catch (err) {
      console.log(err);
    }
  };

  const openPaymentModal = useCallback((debtId: number) => {
    setPaymentDebtId(debtId);
    setIsPaymentModalOpen(true);
  }, []);

  const calculateCuota = useCallback(() => {
    const total = Number(formValues.total_amount);
    const installments = Number(formValues.installments_total);
    if (!total || !installments) return "0";
    return (total / installments).toFixed(2);
  }, [formValues.total_amount, formValues.installments_total]);

  return (
    <View style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scroll_content}
        >
          <View style={styles.greeting_container}>
            <Text style={styles.greeting}>Deudas</Text>
          </View>

          <BalanceCard title="Deuda Total Pendiente" value={totalPending} />
          <View style={{ marginVertical: Spacing.two_max }}>
            <Pressable
              style={styles.add_item}
              onPress={() => setIsModalOpen(true)}
            >
              <BadgePlus size={20} color={Colors.primary} />
              <Text style={styles.add_item_text}>Nueva Deuda</Text>
            </Pressable>
          </View>

          <View>
            <Text style={styles.upcoming_duedate}>Proximos vencimientos</Text>
          </View>

          <View>
            <Text style={styles.upcoming_duedate}>Deudas Activas</Text>
            {debts.map((debt) => (
              <DebtCard key={debt.id} debt={debt} onPay={openPaymentModal} />
            ))}
            <View></View>
          </View>
        </ScrollView>

        <BottomSheet
          isOpen={isModalOpen}
          labelSubmit="Añadir Deuda"
          onSubmit={addDebt}
          title="Nueva Deuda"
          onClose={() => {
            setIsModalOpen(false);
            resetForm();
          }}
        >
          <View style={{ gap: Spacing.one }}>
            <Input
              value={formValues.description}
              changeText={(text) => handleChange("description", text)}
              error={errors.description}
              icon={Notebook}
              placeholder="Descripción"
            />
            <Input
              value={formValues.total_amount}
              changeText={(text) => handleChange("total_amount", text)}
              error={errors.total_amount}
              icon={BadgeDollarSign}
              placeholder="Cantidad"
              keyboard="numeric"
            />
            <Input
              value={formValues.due_date}
              changeText={(text) => {
                const digits = text.replace(/\D/g, "").slice(0, 8);
                const formatted = digits
                  .replace(/(\d{2})(\d)/, "$1/$2")
                  .replace(/(\d{2})(\d)/, "$1/$2");
                handleChange("due_date", formatted);
              }}
              error={errors.due_date}
              placeholder="Vencimiento (opcional)"
              keyboard="numeric"
              icon={Calendar}
            />
            <Pressable onPress={() => setIsInstallments((prev) => !prev)}>
              <Text
                style={{
                  fontFamily: Fonts.bold,
                  fontSize: 16,
                  marginBottom: Spacing.two_max,
                  color: isInstallments
                    ? Colors.secondary
                    : Colors.text_disabled,
                }}
              >
                ¿Dividir en cuotas?
              </Text>
            </Pressable>
            {isInstallments && (
              <View>
                <View
                  style={{
                    flexDirection: "row",
                    gap: Spacing.two,
                    marginBottom: Spacing.one,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Input
                      value={formValues.installments_total}
                      changeText={(text) =>
                        handleChange("installments_total", text)
                      }
                      error={errors.installments_total}
                      placeholder="# Cuotas"
                      keyboard="numeric"
                      icon={BadgeDollarSign}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontFamily: Fonts.semiBold,
                        fontSize: 14,
                        textAlign: "center",
                        color: Colors.text_disabled,
                      }}
                    >
                      Cada cuota
                    </Text>
                    <Text
                      style={{
                        fontFamily: Fonts.bold,
                        fontSize: 20,
                        textAlign: "center",
                        color: Colors.secondary,
                      }}
                    >
                      ${calculateCuota()}
                    </Text>
                  </View>
                </View>
                <Input
                  value={formValues.reminder_day}
                  changeText={(text) => {
                    const digits = text.replace(/\D/g, "").slice(0, 8);
                    const formatted = digits
                      .replace(/(\d{2})(\d)/, "$1/$2")
                      .replace(/(\d{2})(\d)/, "$1/$2");
                    handleChange("reminder_day", formatted);
                  }}
                  error={errors.reminder_day}
                  placeholder="Día de recordatorio"
                  keyboard="numeric"
                  icon={Calendar}
                />
              </View>
            )}
          </View>
        </BottomSheet>

        <BottomSheet
          isOpen={isPaymentModalOpen}
          labelSubmit="Abonar"
          onSubmit={handlePayment}
          title="Abonar"
          onClose={() => {
            setIsPaymentModalOpen(false);
            setPaymentDebtId(null);
            paymentForm.resetForm();
          }}
        >
          <View style={{ gap: Spacing.one }}>
            <Input
              value={paymentForm.formValues.amount}
              changeText={(text) => paymentForm.handleChange("amount", text)}
              error={paymentForm.errors.amount}
              icon={BadgeDollarSign}
              placeholder="Monto"
              keyboard="numeric"
            />
            <Input
              value={paymentForm.formValues.notes}
              changeText={(text) => paymentForm.handleChange("notes", text)}
              error={null}
              icon={Notebook}
              placeholder="Nota (opcional)"
            />
          </View>
        </BottomSheet>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    flex: 1,
    paddingHorizontal: Spacing.three,
  },
  scroll_content: {
    paddingBottom: Spacing.six,
  },
  greeting_container: {
    paddingTop: Spacing.three,
    marginBottom: Spacing.five,
  },
  greeting: {
    fontSize: 36,
    fontFamily: Fonts.bold,
  },
  upcoming_duedate: {
    fontSize: 20,
    fontFamily: Fonts.semiBold,
    marginBottom: Spacing.two_max,
  },
  add_item: {
    paddingVertical: Spacing.two_max,
    borderRadius: 12,
    backgroundColor: "#EAE1DA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    marginBottom: Spacing.two_max,
  },
  add_item_text: {
    fontSize: 18,
    fontFamily: Fonts.semiBold,
    color: Colors.primary,
  },
});

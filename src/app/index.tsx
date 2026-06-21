import { ActionButton } from "@/components/home/action-button";
import { TransactionItem } from "@/components/home/transaction-item";
import { BalanceCard } from "@/components/shared/balance-card";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Input } from "@/components/ui/input";
import { Colors, Fonts, Spacing } from "@/constants/theme";
import { useForm } from "@/hooks/useForm";
import { useIncome } from "@/hooks/useIncome";
import { useItems } from "@/hooks/useItems";
import { usePendingAction } from "@/hooks/usePendingAction";
import { useFocusEffect, useRouter } from "expo-router";
import {
  BadgeDollarSign,
  Notebook,
  PlusCircleIcon,
  ShoppingBasket,
} from "lucide-react-native";
import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { setAction } = usePendingAction();
  const { totalIncome, add, load } = useIncome();
  const { recentMovements, totalSpent, loadRecentMovements, loadTotalSpent } =
    useItems();
  const { formValues, handleChange, resetForm, validate, errors } = useForm(
    {
      amount: "",
      description: "",
    },
    {
      amount: (value) => {
        const toNumber = Number(value);
        return !value || isNaN(toNumber) || toNumber <= 0
          ? "Ingresá un monto válido"
          : null;
      },
      description: (value) =>
        !value.trim() ? "La descripción es obligatoria" : null,
    },
  );
  const router = useRouter();

  const addIncome = async () => {
    if (!validate()) {
      return;
    }

    try {
      await add({
        amount: Number(formValues.amount),
        description: formValues.description,
      });
      await loadRecentMovements();
      resetForm();

      setIsModalOpen(false);
    } catch (err) {
      console.log(err);
    }
  };

  const navigateToAddItem = () => {
    setAction("addItem");
    setTimeout(() => router.navigate("/shopping"), 50);
  };

  useFocusEffect(() => {
    load();
    loadTotalSpent();
    loadRecentMovements();
  });

  return (
    <View style={styles.container}>
      <SafeAreaView>
        <View style={styles.greeting_container}>
          <Text style={styles.greeting}>Hola, Ángel</Text>
          <Text style={styles.subtitle}>Aquí está su resumen financiero.</Text>
        </View>
        <BalanceCard title="Balance Total" value={totalIncome - totalSpent} />

        {/* Acciones */}
        <View style={styles.actions_container}>
          <ActionButton
            icon={PlusCircleIcon}
            label="Nuevo Ingreso"
            press={() => setIsModalOpen(true)}
          />
          <ActionButton
            icon={ShoppingBasket}
            label="Añadir a compras"
            press={navigateToAddItem}
          />
          {/*  <ActionButton
            icon={CreditCard}
            label="Deudas"
            press={() => console.log("Hola")}
          /> */}
        </View>

        <View>
          <View style={styles.transactions_text}>
            <Text style={styles.transactions_title}>
              Transacciones Recientes
            </Text>
            {/* <Text style={styles.transactions_link}>Ver todas</Text> */}
          </View>

          {recentMovements.length === 0 ? (
            <Text style={styles.transaction_list_empty}>
              No hay transacciones recientes.
            </Text>
          ) : (
            <FlatList
              data={recentMovements}
              style={styles.transaction_list}
              keyExtractor={(item) => item.id}
              renderItem={({ item, index }) => {
                const isLast = index === recentMovements.length - 1;
                return (
                  <Animated.View
                    entering={FadeInDown.duration(250)}
                    exiting={FadeOutUp.duration(200)}
                  >
                    <TransactionItem movement={item} isLast={isLast} />
                  </Animated.View>
                );
              }}
            />
          )}
        </View>
        <BottomSheet
          isOpen={isModalOpen}
          labelSubmit="Añadir Ingreso"
          onSubmit={addIncome}
          title="Nuevo Ingreso"
          onClose={() => {
            setIsModalOpen(false);
            resetForm();
          }}
        >
          <View style={{ gap: Spacing.one }}>
            <Input
              value={formValues.amount}
              changeText={(text) => handleChange("amount", text)}
              error={errors.amount}
              icon={BadgeDollarSign}
              placeholder="Cantidad"
              keyboard="numeric"
            />

            <Input
              value={formValues.description}
              changeText={(text) => handleChange("description", text)}
              error={errors.description}
              icon={Notebook}
              placeholder="Descripción"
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
    paddingHorizontal: Spacing.three,
    backgroundColor: Colors.bg,
  },
  greeting_container: {
    paddingTop: Spacing.three,
    marginBottom: Spacing.five,
  },
  greeting: {
    fontSize: 36,
    fontFamily: Fonts.bold,
  },
  subtitle: {
    fontSize: 18,
    fontFamily: Fonts.medium,
    color: "#404944",
  },
  actions_container: {
    flexDirection: "row",
    gap: Spacing.two,
    marginTop: Spacing.four,
    marginBottom: Spacing.five,
  },
  transactions_text: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.three,
    borderColor: Colors.border,
    paddingBottom: Spacing.two,
    borderBottomWidth: 1,
  },
  transactions_title: {
    fontSize: 20,
    fontFamily: Fonts.semiBold,
  },
  transactions_link: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: Colors.primary,
  },
  transaction_list_empty: {
    color: Colors.secondary,
    textAlign: "center",
    fontFamily: Fonts.semiBold,
    fontSize: 16,
  },
  transaction_list: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
});

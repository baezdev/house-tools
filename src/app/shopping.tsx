import { Input } from "@/components/ui/input";
import { Colors, Fonts, Spacing } from "@/constants/theme";
import { useForm } from "@/hooks/useForm";
import { FlatList, StyleSheet, Text, View, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BadgePlus,
  Search,
  Apple,
  CircleDollarSign,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { Category, Item, ItemStatus } from "@/db/types";
import { ListTab } from "@/components/shopping-list/list-tab";
import { useItems } from "@/hooks/useItems";
import { ShopItem } from "@/components/shopping-list/shop-item";
import { useCategories } from "@/hooks/useCategories";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { CategoryPill } from "@/components/shopping-list/category-pill";
import { useIncome } from "@/hooks/useIncome";
import { usePendingAction } from "@/hooks/usePendingAction";
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeOutUp,
} from "react-native-reanimated";

export default function Shopping() {
  const {
    items: products,
    account,
    buy,
    add,
    remove,
    totalSpent,
    todaySpent,
    loadItems,
    loadTodayExpenses,
    loadTotalSpent,
  } = useItems();
  const { totalIncome, load } = useIncome();
  const { formValues, handleChange, errors, validate, resetForm } = useForm(
    {
      product: "",
    },
    {
      product: (value) => (!value.trim() ? "Producto obligatorio" : null),
    },
  );
  const {
    formValues: formValuesPrice,
    handleChange: handleChangePrice,
    errors: errorsPrices,
    validate: validatePrice,
    resetForm: resetFormPrice,
  } = useForm(
    {
      price: "",
    },
    {
      price: (value) => {
        const toNumber = Number(value);
        return !value || isNaN(toNumber) || toNumber <= 0
          ? "Ingresá un monto válido"
          : null;
      },
    },
  );
  const { categories } = useCategories();
  const [tabActive, setTabActive] = useState<ItemStatus>("needed");
  const [isOpenModalAddItem, setIsOpenModalAddItem] = useState(false);
  const [isOpenModalSetPrice, setIsOpenModalSetPrice] = useState(false);
  const [category, setCategory] = useState<Category | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [itemSelect, setItemSelect] = useState<Item | null>(null);
  const { action, setAction } = usePendingAction();

  useEffect(() => {
    if (action === "addItem") {
      setIsOpenModalAddItem(true);
      setAction(null);
    }
  }, [action]);

  const changeTab = async (tab: ItemStatus) => {
    await loadItems(tab);
    setTabActive(tab);
  };

  const toggleStatusToBought = async (id: number) => {
    await buy(id);
    await loadItems("needed");
  };

  const handleSaveItemPrice = async (id: number, price: number) => {
    if (!validatePrice()) {
      return;
    }

    try {
      await account(id, price);
      await Promise.all([
        loadItems("bought"),
        loadTodayExpenses(),
        loadTotalSpent(),
        load(),
      ]);
      setIsOpenModalSetPrice(false);
      resetFormPrice();
    } catch (err) {
      console.log(err);
    }
  };

  const handleDeleteItem = async (id: number) => {
    await remove(id);
    await loadItems("needed");
  };

  const handleSaveItem = async () => {
    if (!validate()) {
      return;
    }

    try {
      setIsLoading(true);
      await add(formValues.product, category?.id);
      resetForm();
      setCategory(null);
    } catch (e) {
      console.log(e);
    } finally {
      setIsLoading(false);
      setIsOpenModalAddItem(false);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView>
        <View style={styles.greeting_container}>
          <Text style={styles.greeting}>Lista de compras</Text>
        </View>
        {/* <Input
          value={formValues.search}
          changeText={(text) => handleChange("search", text)}
          placeholder="Buscar producto"
          icon={Search}
          bgColor="white"
        /> */}
        <View style={styles.quantities}>
          <View style={styles.amount}>
            <Text style={styles.amount_text}>Balance:</Text>
            <Animated.Text
              key={totalIncome - totalSpent}
              entering={FadeInUp.duration(200)}
              style={styles.amount_number}
            >
              ${(totalIncome - totalSpent).toFixed(2)}
            </Animated.Text>
          </View>
          <View style={styles.amount}>
            <Text style={styles.amount_text}>Gastado hoy:</Text>
            <Animated.Text
              key={todaySpent}
              entering={FadeInUp.duration(200)}
              style={styles.amount_number}
            >
              ${todaySpent.toFixed(2)}
            </Animated.Text>
          </View>
        </View>

        <View style={styles.tabs}>
          <ListTab
            isActive={tabActive === "needed"}
            label="Necesito"
            onpress={() => changeTab("needed")}
          />

          <ListTab
            isActive={tabActive === "bought"}
            label="Compré"
            onpress={() => changeTab("bought")}
          />

          <ListTab
            isActive={tabActive === "accounted"}
            label="Contabilicé"
            onpress={() => changeTab("accounted")}
          />
        </View>
        <View style={styles.list_container}>
          {tabActive === "needed" && (
            <Animated.View
              entering={FadeInDown.duration(250)}
              exiting={FadeOutUp.duration(200)}
            >
              <Pressable
                style={styles.add_item}
                onPress={() => setIsOpenModalAddItem(true)}
              >
                <BadgePlus size={20} color={Colors.primary} />
                <Text style={styles.add_item_text}>Agregar Producto</Text>
              </Pressable>
            </Animated.View>
          )}
          {products.length === 0 ? (
            <Animated.Text
              entering={FadeInDown.duration(250)}
              exiting={FadeOutUp.duration(200)}
              style={styles.empty_list}
            >
              No hay productos en la lista
            </Animated.Text>
          ) : (
            <FlatList
              key={tabActive}
              data={products}
              keyExtractor={(item) => `${item.id}-${item.name}`}
              renderItem={({ item }) => (
                <Animated.View
                  entering={FadeInDown.duration(250)}
                  exiting={FadeOutUp.duration(200)}
                >
                  <ShopItem
                    item={item}
                    checked={item.status !== "needed"}
                    sliding={item.status === "needed"}
                    viewDate={item.status === "accounted"}
                    onpress={() => {
                      if (item.status === "needed") {
                        toggleStatusToBought(item.id);
                        return;
                      }

                      if (item.status === "bought") {
                        setItemSelect(item);
                        setIsOpenModalSetPrice(true);
                        return;
                      }
                    }}
                    ondelete={() => handleDeleteItem(item.id)}
                    priceView={item.status === "accounted"}
                  />
                </Animated.View>
              )}
              style={styles.list}
            />
          )}
        </View>
        <BottomSheet
          isOpen={isOpenModalAddItem}
          onClose={() => {
            setIsOpenModalAddItem(false);
            resetForm();
            setCategory(null);
          }}
          title="Nuevo Producto"
          labelSubmit={!isLoading ? "Agregar Producto" : "Agregando..."}
          onSubmit={handleSaveItem}
        >
          <Input
            value={formValues.product}
            changeText={(text) => handleChange("product", text)}
            error={errors.product}
            icon={Apple}
            placeholder="Producto"
          />
          <View>
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                fontSize: 18,
                marginBottom: Spacing.two,
              }}
            >
              Categoria
            </Text>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: Spacing.two,
              }}
            >
              {categories.map((cat) => {
                const isSelected = category?.name === cat.name;
                return (
                  <CategoryPill
                    key={cat.id}
                    category={cat}
                    isSelected={isSelected}
                    onpress={() => setCategory(cat)}
                  />
                );
              })}
            </View>
          </View>
        </BottomSheet>

        <BottomSheet
          isOpen={isOpenModalSetPrice}
          onClose={() => {
            setIsOpenModalSetPrice(false);
            resetFormPrice();
          }}
          title="Añadir precio"
          labelSubmit={!isLoading ? "Agregar Precio" : "Agregando..."}
          onSubmit={() =>
            handleSaveItemPrice(
              itemSelect?.id ?? 0,
              Number(formValuesPrice.price),
            )
          }
        >
          <Input
            value={formValuesPrice.price}
            changeText={(text) => handleChangePrice("price", text)}
            error={errorsPrices.price}
            icon={CircleDollarSign}
            placeholder="Precio del Producto"
            keyboard="numeric"
          />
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
  tabs: {
    flexDirection: "row",
  },
  list_container: {
    marginTop: Spacing.four,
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
  empty_list: {
    color: Colors.secondary,
    textAlign: "center",
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    marginTop: Spacing.five,
  },
  list: {
    gap: Spacing.two,
    height: 450,
  },
  quantities: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    justifyContent: "space-between",
    marginBottom: Spacing.three,
  },
  amount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  amount_text: {
    color: Colors.text_disabled,
    fontSize: 14,
  },
  amount_number: {
    color: Colors.secondary,
    fontFamily: Fonts.bold,
    fontSize: 18,
  },
});

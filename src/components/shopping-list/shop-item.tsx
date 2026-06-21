import { Colors, Fonts, Spacing } from "@/constants/theme";
import { Item } from "@/db/types";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Swipe from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
  SharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { Trash } from "lucide-react-native";
import { formatDate } from "@/utils";

type Props = {
  item: Item;
  checked?: boolean;
  onpress?: () => void;
  ondelete: () => void;
  sliding?: boolean;
  priceView?: boolean;
  viewDate?: boolean;
};

function RightAction({
  dragX,
  ondelete,
}: {
  dragX: SharedValue<number>;
  ondelete: () => void;
}) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: dragX.value + 70 }],
    opacity: withTiming(dragX.value < -50 ? 1 : 0.3),
  }));

  return (
    <Animated.View style={[styles.deleteContainer, style]}>
      <Pressable onPress={ondelete} style={styles.deleteButton}>
        <Trash color="white" />
      </Pressable>
    </Animated.View>
  );
}

export function ShopItem({
  item,
  checked,
  onpress,
  ondelete,
  viewDate = false,
  sliding = false,
  priceView = false,
}: Props) {
  const renderActions = (
    progress: SharedValue<number>,
    dragX: SharedValue<number>,
  ) => {
    return <RightAction dragX={dragX} ondelete={ondelete} />;
  };

  return (
    <Swipe renderRightActions={renderActions} enabled={sliding}>
      <Pressable
        style={[styles.row, { marginBottom: Spacing.two_max }]}
        onPress={onpress}
      >
        <View style={styles.left}>
          <View
            style={{
              width: 18,
              height: 18,
              borderWidth: 1,
              borderColor: Colors.border,
              borderRadius: 4,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: 12,
                height: 10.8,
                borderRadius: 2,
                backgroundColor: checked ? Colors.ripple : "transparent",
              }}
            ></View>
          </View>
          <View>
            <Text style={styles.description}>{item.name}</Text>
            <View style={{ flexDirection: "row" }}>
              <Text style={styles.category}>
                {item.category_name ?? "Sin categoria"}
              </Text>
              {viewDate && (
                <>
                  <Text style={{ marginHorizontal: 8 }}>|</Text>
                  <Text style={styles.category}>
                    {item.status === "accounted" &&
                      item.purchase_date &&
                      formatDate(new Date(item.purchase_date))}
                  </Text>
                </>
              )}
            </View>
          </View>
        </View>
        {priceView && <Text style={[styles.amount]}>${item.price}</Text>}
      </Pressable>
    </Swipe>
  );
}
const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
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
    marginBottom: 1,
  },
  category: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: "#404944",
  },
  amount: {
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  income: { color: Colors.secondary },
  expense: { color: "#D32F2F" },
  deleteContainer: {
    backgroundColor: "#D32F2F",
    justifyContent: "center",
    alignItems: "center",
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    marginBottom: Spacing.two_max,
    width: 80,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  deleteButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

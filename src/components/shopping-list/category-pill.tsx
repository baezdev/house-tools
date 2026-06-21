import { Colors, Fonts, Spacing } from "@/constants/theme";
import { Category } from "@/db/types";
import { Pressable, Text } from "react-native";

interface Props {
  category: Category;
  isSelected: boolean;
  onpress: () => void;
}

export function CategoryPill({ category, isSelected, onpress }: Props) {
  return (
    <Pressable
      key={category.id}
      style={{
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        paddingVertical: Spacing.one,
        paddingHorizontal: Spacing.two,
        backgroundColor: isSelected ? Colors.ripple : Colors.bg,
      }}
      onPress={onpress}
    >
      <Text
        style={{
          fontSize: 15,
          fontFamily: Fonts.semiBold,
          color: Colors.primary,
        }}
      >
        {category.name}
      </Text>
    </Pressable>
  );
}

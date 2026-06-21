import { Colors, Fonts, Spacing } from "@/constants/theme";
import { ReactElement, useEffect, useState } from "react";
import {
  Keyboard,
  Modal as ModalNative,
  Platform,
  Pressable,
  Text,
  useWindowDimensions,
} from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { runOnJS } from "react-native-worklets";

interface Props {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactElement[] | ReactElement;
  onSubmit: () => void;
  labelSubmit: string;
}

export function BottomSheet({
  title,
  isOpen,
  onClose,
  onSubmit,
  labelSubmit,
  children,
}: Props) {
  const { height: screenHeight } = useWindowDimensions();
  const offset = useSharedValue(screenHeight);
  const opacity = useSharedValue(0);
  const keyboardHeight = useSharedValue(0);
  const [kbHeight, setKbHeight] = useState(0);
  const [visible, setVisible] = useState(false);

  const animateClose = () => {
    keyboardHeight.value = 0;
    setKbHeight(0);
    opacity.value = withTiming(0, { duration: 50 });
    offset.value = withSpring(screenHeight, { damping: 100 }, (finished) => {
      if (finished) {
        runOnJS(setVisible)(false);
        runOnJS(onClose)();
      }
    });
  };

  const backdropStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      opacity.value,
      [0, 0.3],
      ['rgba(0,0,0,0)', 'rgba(0,0,0,0.3)'],
    ),
  }));

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value - keyboardHeight.value }],
  }));

  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        const height = e.endCoordinates.height;
        setKbHeight(height);
        keyboardHeight.value = withTiming(height, { duration: 250 });
      },
    );
    const hide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKbHeight(0);
        keyboardHeight.value = withTiming(0, { duration: 250 });
      },
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setVisible(true);
      offset.value = withSpring(0, { damping: 100 });
      opacity.value = withTiming(0.3, { duration: 100 });
    }

    if (!isOpen) {
      animateClose();
    }
  }, [isOpen]);

  const maxSheetHeight =
    kbHeight > 0 ? screenHeight * 0.9 - kbHeight : screenHeight * 0.9;

  return (
    <ModalNative visible={visible} transparent statusBarTranslucent>
      <Animated.View
        style={[
          {
            flex: 1,
            justifyContent: "flex-end",
          },
          backdropStyle,
        ]}
      >
        <Pressable style={{ flex: 1 }} onPress={animateClose}></Pressable>
        <Animated.View
          style={[
            {
              backgroundColor: Colors.white,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingHorizontal: Spacing.three,
              gap: Spacing.two,
              paddingBottom: 42,
              paddingTop: 36,
              maxHeight: maxSheetHeight,
            },
            animatedStyle,
          ]}
        >
          <Text style={{ fontFamily: Fonts.semiBold, fontSize: 24 }}>
            {title}
          </Text>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
          <Pressable
            style={{
              backgroundColor: Colors.primary,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: Colors.border,
              paddingHorizontal: Spacing.one,
              paddingVertical: 14,
            }}
            onPress={onSubmit}
          >
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                fontSize: 16,
                color: Colors.white,
                textAlign: "center",
              }}
            >
              {labelSubmit}
            </Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </ModalNative>
  );
}

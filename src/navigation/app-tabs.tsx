import { Colors } from "@/constants/theme";
import { Tabs } from "expo-router";
import { CreditCard, House, ShoppingBasket } from "lucide-react-native";

export function AppTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.secondary,
        tabBarInactiveTintColor: "#6e706f",
        tabBarStyle: {
          backgroundColor: Colors.bg,
          shadowColor: "transparent",
          borderTopColor: Colors.border,
          borderTopWidth: 0.7,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          tabBarIcon: ({ color, size }) => <House size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="shopping"
        options={{
          title: "Compras",
          tabBarIcon: ({ color, size }) => (
            <ShoppingBasket size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="debts"
        options={{
          title: "Deudas",
          tabBarIcon: ({ color, size }) => (
            <CreditCard size={size} color={color} />
          ),
        }}
      />
      {/*<NativeTabs
      backgroundColor={Colors.bg}
      indicatorColor={Colors.secondary}
      labelStyle={{ color: Colors.primary }}
      rippleColor={Colors.ripple}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={<House size={20} color={Colors.primary} />}
        ></NativeTabs.Trigger.Icon>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="shopping">
        <NativeTabs.Trigger.Label>Compras</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="shopping_bag" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="debts">
        <NativeTabs.Trigger.Label>Deudas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="credit_card" />
      </NativeTabs.Trigger>
    </NativeTabs>*/}
    </Tabs>
  );
}

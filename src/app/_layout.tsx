import { migrateDb } from "@/db";
import { DB_NAME } from "@/db/config";
import { AppTabs } from "@/navigation/app-tabs";
import { PendingActionProvider } from "@/hooks/usePendingAction";
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  useFonts,
} from "@expo-google-fonts/manrope";
import * as SplashScreen from "expo-splash-screen";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import { Suspense, useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <SQLiteProvider databaseName={DB_NAME} onInit={migrateDb}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style="inverted" />
        <PendingActionProvider>
          <AppTabs />
        </PendingActionProvider>
      </GestureHandlerRootView>
    </SQLiteProvider>
  );
}

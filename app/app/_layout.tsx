import "@/global.css";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/useColorScheme";
import { StorageService } from "@/utils/storage";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true);
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState<
    boolean | null
  >(null);

  useEffect(() => {
    if (loaded) {
      checkOnboardingStatus();
    }
  }, [loaded]);

  useEffect(() => {
    if (shouldShowOnboarding !== null && !isCheckingOnboarding) {
      if (shouldShowOnboarding) {
        {/*router.replace("/onboarding" as any)*/ }
      } else {
        router.replace("/(tabs)/home" as any);
      }
    }
  }, [shouldShowOnboarding, isCheckingOnboarding, router]);

  const checkOnboardingStatus = async () => {
    try {
      const data = await StorageService.getOnboardingData();

      // Determine if we should show onboarding
      const needsOnboarding = !data || !data.isCompleted;
      setShouldShowOnboarding(needsOnboarding);
    } catch (error) {
      console.error("Error checking onboarding status:", error);
      // On error, assume onboarding is needed
      setShouldShowOnboarding(true);
    } finally {
      setIsCheckingOnboarding(false);
    }
  };

  if (!loaded || isCheckingOnboarding) {
    // Show loading screen while checking onboarding status
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#fff",
        }}
      >
        <ActivityIndicator size="large" color="#539df3" />
      </View>
    );
  }
  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

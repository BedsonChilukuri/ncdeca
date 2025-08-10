import OnboardingCountyScreen from "@/components/onboarding/OBCounty";
import OnboardingLoginScreen from "@/components/onboarding/OBLogin";
import OnboardingNameScreen from "@/components/onboarding/OBName";
import OnboardingPasswordScreen from "@/components/onboarding/OBPassword";
import OnboardingTagsScreen from "@/components/onboarding/OBTags";
import {
  OnboardingProvider,
  useOnboarding,
} from "@/contexts/OnboardingContext";
import { OnboardingData, StorageService } from "@/utils/storage";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

const OnboardingContent = () => {
  const { currentStep } = useOnboarding();

  switch (currentStep) {
    case 0:
      return <OnboardingNameScreen />;
    case 1:
      return <OnboardingCountyScreen />;
    case 2:
      return <OnboardingTagsScreen />;
    case 3:
      return <OnboardingPasswordScreen />;
    case 4:
      return <OnboardingLoginScreen />;
    default:
      return <OnboardingNameScreen />;
  }
};

export default function OnboardingScreen() {
  const [initialData, setInitialData] = useState<OnboardingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    const data = await StorageService.getOnboardingData();
    setInitialData(data);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#539df3" />
        <Text className="mt-2.5 text-base text-gray-600">Loading...</Text>
      </View>
    );
  }

  return (
    <OnboardingProvider initialData={initialData || undefined}>
      <OnboardingContent />
    </OnboardingProvider>
  );
}

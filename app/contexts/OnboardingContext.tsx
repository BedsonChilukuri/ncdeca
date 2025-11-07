import { OnboardingData, StorageService } from "@/utils/storage";
import { useRouter } from "expo-router";
import React, { createContext, ReactNode, useContext, useState } from "react";

interface OnboardingContextType {
  currentStep: number;
  userData: any;
  updateStep: (step: number, data?: any) => Promise<void>;
  completeOnboarding: (finalData?: any) => Promise<void>;
  goToNextStep: (data?: any) => Promise<void>;
  goToPreviousStep: () => void;
  goToStep: (num: number) => void;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(
  undefined,
);

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error("useOnboarding must be used within an OnboardingProvider");
  }
  return context;
};

interface OnboardingProviderProps {
  children: ReactNode;
  initialData?: OnboardingData;
}

export const OnboardingProvider: React.FC<OnboardingProviderProps> = ({
  children,
  initialData,
}) => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(initialData?.currentStep || 0);
  const [userData, setUserData] = useState(initialData?.userData || {});

  const updateStep = async (step: number, data?: any) => {
    setCurrentStep(step);
    if (data) {
      const newUserData = { ...userData, ...data };
      setUserData(newUserData);
      await StorageService.updateOnboardingStep(step, newUserData);
    } else {
      await StorageService.updateOnboardingStep(step, userData);
    }
  };

  const goToNextStep = async (data?: any) => {
    const nextStep = currentStep + 1;
    await updateStep(nextStep, data);
  };

  const goToPreviousStep = () => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      StorageService.updateOnboardingStep(prevStep, userData);
    }
  };

  const completeOnboarding = async (finalData?: any) => {
    const finalUserData = { ...userData, ...finalData };
    await StorageService.completeOnboarding(finalUserData);
    router.replace("/(tabs)/home" as any);
  };

  const goToStep = (num: number) => {
    setCurrentStep(num);
  };

  return (
    <OnboardingContext.Provider
      value={{
        currentStep,
        userData,
        updateStep,
        completeOnboarding,
        goToNextStep,
        goToPreviousStep,
        goToStep,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
};

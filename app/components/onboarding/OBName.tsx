import { useOnboarding } from "@/contexts/OnboardingContext";
import { useState } from "react";
import { View, Text, TouchableOpacity, TextInput, Linking } from "react-native";

// Step 1: Name
export default function OnboardingNameScreen() {
  const { goToNextStep, goToStep } = useOnboarding();
  const [name, setName] = useState("");

  const handleNext = () => {
    if (name.trim()) {
      goToNextStep({ name: name.trim() });
    }
  };

  return (
    <View className="flex-1 p-5 justify-center bg-white">
      <Text className="text-3xl font-bold mb-2.5 text-center text-gray-800">
        Welcome! What&apos;s your name?
      </Text>
      
      <TextInput
        style={{ fontSize: 16, lineHeight: 20 }}
        className="border border-gray-300 p-4 mb-5 rounded-lg text-base bg-gray-50 text-black"
        placeholder="Enter your name"
        value={name}
        onChangeText={setName}
        placeholderTextColor="#999"
      />

      <TouchableOpacity
        className={`p-4 rounded-lg mb-2.5 ${!name.trim() ? "bg-gray-400" : "bg-blue-500"}`}
        onPress={handleNext}
        disabled={!name.trim()}
      >
        <Text className="text-white text-center text-base font-semibold">
          Next
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="p-4 mt-5"
        onPress={() => {
          goToStep(4);
        }}
      >
        <Text className="text-center text-base text-blue-500 underline">
          Already have an account? Login here
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="p-2"
        onPress={() => {
          Linking.openURL("https://hiant.tech/deca/privacy")
        }}
      >
        <Text className="text-center text-base text-blue-500 underline">
          Privacy Policy
        </Text>
      </TouchableOpacity>
    </View>
  );
}

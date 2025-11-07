import { useOnboarding } from "@/contexts/OnboardingContext";
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { NC_COUNTIES } from "@/constants/Counties";
import { SafeAreaView } from "react-native-safe-area-context";

// Step 2: County
export default function OnboardingCountyScreen() {
  const { userData, goToNextStep, goToPreviousStep } = useOnboarding();
  const [selectedCounty, setSelectedCounty] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCounties = NC_COUNTIES.filter((county) =>
    county.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleNext = () => {
    if (selectedCounty) {
      goToNextStep({ county: selectedCounty });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        className="flex-1 bg-white"
        behavior={Platform.OS === "ios" ? "padding" : "height"} // iOS uses padding
      >
        <View className="flex-1 p-5 justify-center bg-white">
          <Text className="text-3xl font-bold mb-2.5 text-center text-gray-800">
            Hi {userData.name}!
          </Text>
          <Text className="text-base mb-5 text-center text-gray-600">
            What county in North Carolina is your school in?
          </Text>

          <TextInput
            style={{ fontSize: 16, lineHeight: 20 }}
            className="border border-gray-300 p-4 mb-5 rounded-lg text-base bg-gray-50 text-black"
            placeholder="Search counties..."
            value={searchTerm}
            onChangeText={setSearchTerm}
            placeholderTextColor="#999"
          />

          <ScrollView
            className="max-h-80 mb-5"
            showsVerticalScrollIndicator={false}
          >
            {filteredCounties.map((county, index) => (
              <TouchableOpacity
                key={index}
                activeOpacity={1}
                className={`p-4 border rounded-lg mb-2 ${
                  selectedCounty === county
                    ? "bg-blue-500 border-blue-600"
                    : "border-gray-300 bg-gray-50"
                }`}
                onPress={() => setSelectedCounty(county)}
              >
                <Text
                  className={`text-base ${
                    selectedCounty === county
                      ? "text-white font-semibold"
                      : "text-gray-800"
                  }`}
                >
                  {county} County
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            className={`p-4 rounded-lg mb-2.5 ${!selectedCounty ? "bg-gray-400" : "bg-blue-600"}`}
            onPress={handleNext}
            disabled={!selectedCounty}
          >
            <Text className="text-white text-center text-base font-semibold">
              Next
            </Text>
          </TouchableOpacity>

          <TouchableOpacity className="p-4" onPress={goToPreviousStep}>
            <Text className="text-center text-base text-blue-500">Back</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

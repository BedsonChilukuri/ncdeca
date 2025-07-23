import { useOnboarding } from "@/contexts/OnboardingContext";
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";

// North Carolina counties (subset for demonstration)
const NC_COUNTIES = [
  "Alamance",
  "Alexander",
  "Alleghany",
  "Anson",
  "Ashe",
  "Avery",
  "Beaufort",
  "Bertie",
  "Bladen",
  "Brunswick",
  "Buncombe",
  "Burke",
  "Cabarrus",
  "Caldwell",
  "Camden",
  "Carteret",
  "Caswell",
  "Catawba",
  "Chatham",
  "Cherokee",
  "Chowan",
  "Clay",
  "Cleveland",
  "Columbus",
  "Craven",
  "Cumberland",
  "Currituck",
  "Dare",
  "Davidson",
  "Davie",
  "Duplin",
  "Durham",
  "Edgecombe",
  "Forsyth",
  "Franklin",
  "Gaston",
  "Gates",
  "Graham",
  "Granville",
  "Greene",
  "Guilford",
  "Halifax",
  "Harnett",
  "Haywood",
  "Henderson",
  "Hertford",
  "Hoke",
  "Hyde",
  "Iredell",
  "Jackson",
  "Johnston",
  "Jones",
  "Lee",
  "Lenoir",
  "Lincoln",
  "Macon",
  "Madison",
  "Martin",
  "McDowell",
  "Mecklenburg",
  "Mitchell",
  "Montgomery",
  "Moore",
  "Nash",
  "New Hanover",
  "Northampton",
  "Onslow",
  "Orange",
  "Pamlico",
  "Pasquotank",
  "Pender",
  "Perquimans",
  "Person",
  "Pitt",
  "Polk",
  "Randolph",
  "Richmond",
  "Robeson",
  "Rockingham",
  "Rowan",
  "Rutherford",
  "Sampson",
  "Scotland",
  "Stanly",
  "Stokes",
  "Surry",
  "Swain",
  "Transylvania",
  "Tyrrell",
  "Union",
  "Vance",
  "Wake",
  "Warren",
  "Washington",
  "Watauga",
  "Wayne",
  "Wilkes",
  "Wilson",
  "Yadkin",
  "Yancey",
];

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
    <View className="flex-1 p-5 justify-center bg-white">
      <Text className="text-3xl font-bold mb-2.5 text-center text-gray-800">
        Hi {userData.name}!
      </Text>
      <Text className="text-base mb-5 text-center text-gray-600">
        What county in North Carolina is your school in?
      </Text>

      <TextInput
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
            className={`p-4 border rounded-lg mb-2 ${
              selectedCounty === county
                ? "bg-blue-500 border-blue-500"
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
        className={`p-4 rounded-lg mb-2.5 ${!selectedCounty ? "bg-gray-400" : "bg-blue-500"}`}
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
  );
}

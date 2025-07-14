import { useOnboarding } from "@/contexts/OnboardingContext";
import { useState } from "react";
import { View, TouchableOpacity, Text } from "react-native";

// Sample tags for users to choose from
const AVAILABLE_TAGS = [
  { name: 'Sports', color: '#FF6B6B' },
  { name: 'Music', color: '#4ECDC4' },
  { name: 'Art', color: '#45B7D1' },
  { name: 'Science', color: '#96CEB4' },
  { name: 'Technology', color: '#FFEAA7' },
  { name: 'Reading', color: '#DDA0DD' },
  { name: 'Gaming', color: '#98D8C8' },
  { name: 'Photography', color: '#F7DC6F' },
  { name: 'Cooking', color: '#BB8FCE' },
  { name: 'Fitness', color: '#85C1E9' },
];

// Step 3: Tags
export default function OnboardingTagsScreen() {
  const { userData, goToNextStep, goToPreviousStep } = useOnboarding();
  const [selectedTags, setSelectedTags] = useState<typeof AVAILABLE_TAGS>([]);

  const toggleTag = (tag: typeof AVAILABLE_TAGS[0]) => {
	setSelectedTags(prev => {
	  const isSelected = prev.some(t => t.name === tag.name);
	  if (isSelected) {
		return prev.filter(t => t.name !== tag.name);
	  } else if (prev.length < 5) { // Limit to 5 tags
		return [...prev, tag];
	  }
	  return prev;
	});
  };

  const handleNext = () => {
	if (selectedTags.length > 0) {
	  goToNextStep({ tags: selectedTags });
	}
  };

  return (
	<View className="flex-1 p-5 justify-center bg-white">
	  <Text className="text-3xl font-bold mb-2.5 text-center text-gray-800">Choose some tags that fit you!</Text>
	  <Text className="text-base mb-5 text-center text-gray-600">Select up to 5 interests (at least 1 required)</Text>
	  
	  <View className="flex-row flex-wrap mb-5 justify-center">
		{AVAILABLE_TAGS.map((tag, index) => {
		  const isSelected = selectedTags.some(t => t.name === tag.name);
		  return (
			<TouchableOpacity
			  key={index}
			  className={`px-4 py-2 border-2 rounded-full m-1.5 ${
				isSelected ? '' : 'bg-white'
			  }`}
			  style={{
				borderColor: tag.color,
				backgroundColor: isSelected ? tag.color : '#fff'
			  }}
			  onPress={() => toggleTag(tag)}
			>
			  <Text className={`text-sm font-medium ${
				isSelected ? 'text-white font-semibold' : 'text-gray-800'
			  }`}>
				{tag.name}
			  </Text>
			</TouchableOpacity>
		  );
		})}
	  </View>

	  <TouchableOpacity
		className={`p-4 rounded-lg mb-2.5 ${selectedTags.length === 0 ? 'bg-gray-400' : 'bg-blue-500'}`}
		onPress={handleNext}
		disabled={selectedTags.length === 0}
	  >
		<Text className="text-white text-center text-base font-semibold">Next</Text>
	  </TouchableOpacity>
	  
	  <TouchableOpacity className="p-4" onPress={goToPreviousStep}>
		<Text className="text-center text-base text-blue-500">Back</Text>
	  </TouchableOpacity>
	</View>
  );
};
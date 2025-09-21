import { getAllAvailableTags, Tag } from "@/api/user";
import { useOnboarding } from "@/contexts/OnboardingContext";
import { useEffect, useState } from "react";
import { View, TouchableOpacity, Text, ActivityIndicator } from "react-native";

// Step 3: Tags
export default function OnboardingTagsScreen() {
  const { goToNextStep, goToPreviousStep } = useOnboarding();
  const [loading, setLoading] = useState(true);
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);

  useEffect(() => {
    let isActive = true;

    const updateAvailableTags = async () => {
      try {
        setLoading(true);
        const res = await getAllAvailableTags();
        console.log(res);
        if (isActive) setAvailableTags(res);
      } catch (err) {
        console.log(err);
      } finally {
        if (isActive) setLoading(false);
      }
    };

    updateAvailableTags();

    return () => {
      isActive = false;
    };
  }, []);

  const toggleTag = (tag: Tag) => {
    setSelectedTags((prev) => {
      const isSelected = prev.some((t) => t.name === tag.name);
      if (isSelected) {
        return prev.filter((t) => t.name !== tag.name);
      } else if (prev.length < 5) {
        // Limit to 5 tags
        return [...prev, tag];
      }
      return prev;
    });
  };

  const handleNext = () => {
    if (selectedTags.length > 0) {
      goToNextStep({ tags: selectedTags.map((tag) => tag.id) });
    }
  };

  return (
    <View className="flex-1 p-5 justify-center bg-white">
      <Text className="text-3xl font-bold mb-2.5 text-center text-gray-800">
        Choose some tags that fit you!
      </Text>
      <Text className="text-base mb-5 text-center text-gray-600">
        Select up to 5 interests (at least 1 required)
      </Text>

      <View className="flex-row flex-wrap mb-5 justify-center">
        {loading ? (
          <View className="flex-1 justify-center items-center py-10">
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text className="text-gray-500 mt-4 text-center">
              Loading tags...
            </Text>
          </View>
        ) : (
          availableTags.map((tag, index) => {
            const isSelected = selectedTags.some((t) => t.name === tag.name);
            return (
              <TouchableOpacity
                key={index}
                activeOpacity={1}
                className={`px-4 py-2 border-2 rounded-full m-1.5 ${
                  isSelected ? "" : "bg-white"
                }`}
                style={{
                  borderColor: "#" + tag.color,
                  backgroundColor: isSelected ? "#" + tag.color : "#fff",
                }}
                onPress={() => toggleTag(tag)}
              >
                <Text
                  className={`text-sm font-medium ${
                    isSelected ? "text-white font-semibold" : "text-gray-800"
                  }`}
                >
                  {tag.name}
                </Text>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      <TouchableOpacity
        className={`p-4 rounded-lg mb-2.5 ${selectedTags.length === 0 || loading ? "bg-gray-400" : "bg-blue-500"}`}
        onPress={handleNext}
        disabled={selectedTags.length === 0 || loading}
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

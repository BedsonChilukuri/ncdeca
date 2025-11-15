import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TextInput,
  ScrollView,
  Alert,
} from "react-native";
import { useFonts } from "expo-font";
import { getCurrentUser, getAllAvailableTags } from "@/api/user";
import { createNotification } from "@/api/notifications";
import DeleteModal from "./DeleteModal";
import { SafeAreaView } from "react-native-safe-area-context";
interface Tag {
  id: string;
  name: string;
  color: string;
}

export default function NotificationPanel() {
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [fontsLoaded] = useFonts({
    "Figtree-Bold": require("@/assets/fonts/Figtree.ttf"),
  });

  // Form state
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [description, setDescription] = useState("");
  const [senderName, setSenderName] = useState("");
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedMemberTypes, setSelectedMemberTypes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const regionDistrictMap: Record<string, string[]> = {
    DixiePines: ["District 5", "District 7"],
    Coastal: ["District 1", "District 2"],
    Metrolina: ["District 8"],
    Triad: ["District 3", "District 4", "District 6"],
    BlueRidge: ["District 9", "District 10"],
  };

  // Predefined member types based on backend constants
  const availableMemberTypes = [
    { key: "member", label: "Member" },
    { key: "president", label: "President" },
    { key: "candidate", label: "Candidate" },
    { key: "officer", label: "Officer" },
    { key: "school_advisor", label: "School Advisor" },
    { key: "state_advisor", label: "State Advisor" },
  ];

  // Predefined districts - you can modify this list as needed
  const availableDistricts = [
    "District 1",
    "District 2",
    "District 3",
    "District 4",
    "District 5",
    "District 6",
    "District 7",
    "District 8",
    "District 9",
    "District 10",
  ];

  const availableRegions = [
    "BlueRidge",
    "Coastal",
    "DixiePines",
    "Metrolina",
    "Triad",
  ];

  // Load user data and tags on mount
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        // Get current user to set default sender name
        const userData = await getCurrentUser();
        if (userData) {
          setSenderName(userData.name);
        }

        // Get available tags
        const tags = await getAllAvailableTags();
        setAvailableTags(tags);
      } catch (error) {
        console.error("Error loading initial data:", error);
      }
    };

    loadInitialData();
  }, []);

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId],
    );
  };

  const toggleDistrict = (district: string) => {
    setSelectedDistricts((prevDistricts) => {
      const isSelected = prevDistricts.includes(district);

      const newDistricts = isSelected
        ? prevDistricts.filter((d) => d !== district) // remove it
        : [...prevDistricts, district]; // add it

      const newRegions = Object.entries(regionDistrictMap).reduce<string[]>(
        (acc, [region, regionDistricts]) => {
          const allSelected = regionDistricts.every((d) =>
            newDistricts.includes(d),
          );
          if (allSelected) acc.push(region);
          return acc;
        },
        [],
      );

      setSelectedRegions(newRegions);

      return newDistricts;
    });
  };

  const toggleRegion = (region: string) => {
    const districtsForRegion = regionDistrictMap[region] || [];

    setSelectedRegions((prevRegions) => {
      const isSelected = prevRegions.includes(region);

      if (isSelected) {
        setSelectedDistricts((prevDistricts) =>
          prevDistricts.filter((d) => !districtsForRegion.includes(d)),
        );

        // Return a new region array without this region
        return prevRegions.filter((r) => r !== region);
      } else {
        setSelectedDistricts((prevDistricts) => [
          ...new Set([...prevDistricts, ...districtsForRegion]),
        ]);

        return [...prevRegions, region];
      }
    });
  };

  const toggleMemberType = (memberType: string) => {
    setSelectedMemberTypes((prev) =>
      prev.includes(memberType)
        ? prev.filter((mt) => mt !== memberType)
        : [...prev, memberType],
    );
  };

  const handleCreateNotification = async () => {
    if (
      !title.trim() ||
      !detail.trim() ||
      !description.trim() ||
      !senderName.trim()
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    try {
      await createNotification(
        title.trim(),
        detail.trim(),
        description.trim(),
        senderName.trim(),
        selectedTags,
        selectedMemberTypes,
        selectedDistricts,
      );

      Alert.alert("Success", "Notification created successfully!", [
        {
          text: "OK",
          onPress: () => {
            // Reset form
            setTitle("");
            setDetail("");
            setDescription("");
            setSelectedTags([]);
            setSelectedDistricts([]);
            setSelectedMemberTypes([]);
            // Keep sender name as it defaults to user's name
          },
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Error",
        typeof error === "string" ? error : "Failed to create notification",
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!fontsLoaded) {
    return null; // Or a spinner/loading placeholder here
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
      >
        <Text style={styles.title}>Create Notification</Text>
        <Text style={styles.subtitle}>
          Send important updates to your audience
        </Text>

        {/* Title Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Title *</Text>
          <TextInput
            style={styles.textInput}
            value={title}
            onChangeText={setTitle}
            placeholder="Enter notification title"
            placeholderTextColor="#999"
          />
        </View>

        {/* Detail Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Subtitle *</Text>
          <TextInput
            style={styles.textInput}
            value={detail}
            onChangeText={setDetail}
            placeholder="Enter notification message"
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Description Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Message *</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Enter notification message"
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Sender Name Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Sender Name *</Text>
          <TextInput
            style={styles.textInput}
            value={senderName}
            onChangeText={setSenderName}
            placeholder="Enter sender name"
            placeholderTextColor="#999"
          />
        </View>

        {/* Tags Selection */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Target Tags</Text>
          <Text style={styles.fieldSubtext}>
            Only show notifications to members with these tags enabled
          </Text>
          <View style={styles.tagsContainer}>
            {availableTags.map((tag) => (
              <TouchableOpacity
                activeOpacity={1}
                key={tag.id}
                style={[
                  styles.tagChip,
                  selectedTags.includes(tag.id) && styles.tagChipSelected,
                ]}
                onPress={() => toggleTag(tag.id)}
              >
                <Text
                  style={[
                    styles.tagChipText,
                    selectedTags.includes(tag.id) && styles.tagChipTextSelected,
                  ]}
                >
                  {tag.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Member Types Selection */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Target Member Types</Text>
          <Text style={styles.fieldSubtext}>
            Select member roles to target. If none selected, notification will
            be sent to all member types
          </Text>
          <View style={styles.tagsContainer}>
            {availableMemberTypes.map((memberType) => (
              <TouchableOpacity
                activeOpacity={1}
                key={memberType.key}
                style={[
                  styles.tagChip,
                  selectedMemberTypes.includes(memberType.key) &&
                    styles.tagChipSelected,
                ]}
                onPress={() => toggleMemberType(memberType.key)}
              >
                <Text
                  style={[
                    styles.tagChipText,
                    selectedMemberTypes.includes(memberType.key) &&
                      styles.tagChipTextSelected,
                  ]}
                >
                  {memberType.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Districts Selection */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Target Districts</Text>
          <Text style={styles.fieldSubtext}>
            Only show notifications to members in these districts
          </Text>
          <View style={styles.tagsContainer}>
            {availableDistricts.map((district) => (
              <TouchableOpacity
                key={district}
                activeOpacity={1}
                style={[
                  styles.tagChip,
                  selectedDistricts.includes(district) &&
                    styles.tagChipSelected,
                ]}
                onPress={() => toggleDistrict(district)}
              >
                <Text
                  style={[
                    styles.tagChipText,
                    selectedDistricts.includes(district) &&
                      styles.tagChipTextSelected,
                  ]}
                >
                  {district}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Regions Selection */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Target Regions</Text>
          <Text style={styles.fieldSubtext}>
            Only show notifications to members in these regions
          </Text>
          <View style={styles.tagsContainer}>
            {availableRegions.map((region) => (
              <TouchableOpacity
                key={region}
                activeOpacity={1}
                style={[
                  styles.tagChip,
                  selectedRegions.includes(region) && styles.tagChipSelected,
                ]}
                onPress={() => toggleRegion(region)}
              >
                <Text
                  style={[
                    styles.tagChipText,
                    selectedRegions.includes(region) &&
                      styles.tagChipTextSelected,
                  ]}
                >
                  {region}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleCreateNotification}
          disabled={isLoading}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>
            {isLoading ? "Creating..." : "Create Notification"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button2, isLoading && styles.buttonDisabled]}
          onPress={() => {
            console.log("Delete button pressed"); // Add this
            setIsDeleteModalVisible(true);
            console.log("isDeleteModalVisible:", true); // Add this
          }}
          disabled={isLoading}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>Delete Notification(s)</Text>
        </TouchableOpacity>
      </ScrollView>
      <DeleteModal
        isVisible={isDeleteModalVisible}
        onClose={() => setIsDeleteModalVisible(false)}
        onDeleteSuccess={() => {
          // Optional: Refresh your data after deletion
          setIsDeleteModalVisible(false);
        }}
      />
    </SafeAreaView>
  );
}

// Responsive styles
const { width } = Dimensions.get("window");
const horizontalPadding = width * 0.05; // 5% horizontal padding

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollView: {
    flex: 1,
  },
  container: {
    paddingHorizontal: horizontalPadding,
    paddingVertical: 24,
    paddingBottom: 40,
  },
  title: {
    fontFamily: "Figtree-Bold",
    fontSize: 28,
    color: "#000",
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "Figtree-Bold",
    fontSize: 16,
    color: "#444",
    marginBottom: 32,
    textAlign: "center",
    lineHeight: 22,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontFamily: "Figtree-Bold",
    fontSize: 16,
    color: "#333",
    marginBottom: 8,
  },
  fieldSubtext: {
    fontFamily: "Figtree-Bold",
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
    fontFamily: "Figtree-Bold",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagChip: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  tagChipSelected: {
    backgroundColor: "#539df3",
    borderColor: "#539df3",
  },
  tagChipText: {
    fontFamily: "Figtree-Bold",
    fontSize: 14,
    color: "#333",
  },
  tagChipTextSelected: {
    color: "#fff",
  },
  button: {
    backgroundColor: "#539df3",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 30,
    marginTop: 20,
    shadowColor: "#539df3",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6, // For Android shadow
  },

  button2: {
    backgroundColor: "#FF0000",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 30,
    marginTop: 20,
    shadowColor: "#FF0000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6, // For Android shadow
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    fontFamily: "Figtree-Bold",
    fontSize: 18,
    color: "#fff",
    textAlign: "center",
  },
});

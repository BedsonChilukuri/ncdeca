import {
  Text,
  View,
  StyleSheet,
  Alert,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { getCurrentUser, updateCurrentUser, User } from "@/api/user";
import { StorageService } from "@/utils/storage";
import NameBox from "./NameBox";
import CountyBox from "./CountyBox";
import TypeBox from "./TypeBox";
import LocationBox from "./LocationBox";
import InfoButtonCounty from "./InfoButtonCounty";
import InfoButtonAccount from "./InfoButtonAccount";
import { NC_COUNTIES } from "@/constants/Counties";
import NameTag from "./Nametag";
import { COUNTY_TO_DISTRICT_REGION } from "@/constants/DistrictRegionMap";

export default function AccountInfo() {
  const [user, setUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingName, setEditingName] = useState("");
  const [editingCounty, setEditingCounty] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCountyModal, setShowCountyModal] = useState(false);

  const [fontsLoaded] = useFonts({
    "Figtree-Bold": require("@/assets/fonts/Figtree.ttf"),
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const userData = await getCurrentUser();
      if (userData) {
        setUser(userData);
        setEditingName(userData.name);
        setEditingCounty(userData.county);

        // Also update local storage with member type
        await StorageService.completeOnboarding({
          name: userData.name,
          county: userData.county,
          memberType: userData.member_type,
          tags: userData.tags,
        });
      }
    } catch (error) {
      console.error("Error loading user data:", error);
      Alert.alert("Error", "Failed to load user data");
    } finally {
      setLoading(false);
    }
  };
  const handleSave = async () => {
    if (!user) return;

    try {
      const updatedUser = await updateCurrentUser(
        editingName,
        user.username,
        editingCounty,
      );

      if (updatedUser) {
        setUser(updatedUser);
        setIsEditing(false);
      }
    } catch (error) {
      console.error("Error updating user:", error);
      Alert.alert("Error", "Failed to update account information");
    }
  };

  const handleCancel = () => {
    if (user) {
      setEditingName(user.name);
      setEditingCounty(user.county);
    }
    setIsEditing(false);
    setShowCountyModal(false);
  };

  const handleCountySelect = (county: string) => {
    setEditingCounty(county);
    setShowCountyModal(false);
  };

  if (!user) {
    return <Text>No user data available</Text>;
  }

  const locationInfo = COUNTY_TO_DISTRICT_REGION[user.county] || {
    district: "Unknown",
    region: "Unknown",
  };

  // Helper function to capitalize first letter of each word
  const toTitleCase = (str: string) => {
    return str.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase(),
    );
  };

  if (!fontsLoaded || loading) {
    return <Text>Loading...</Text>;
  }

  if (!user) {
    return <Text>No user data available</Text>;
  }

  return (
    <>
      <NameTag name={loading ? "Loading..." : user.name} />
      <View style={styles.container}>
        <Text style={styles.title}>Account Information</Text>

        {isEditing ? (
          <View style={styles.editContainer}>
            <Text style={styles.label}>Display Name</Text>
            <TextInput
              style={styles.textInput}
              value={editingName}
              onChangeText={setEditingName}
              placeholder="Enter your name"
            />

            <Text style={styles.label}>County</Text>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setShowCountyModal(true)}
            >
              <Text style={styles.dropdownText}>
                {editingCounty || "Select a county"}
              </Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancel}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.infoContainer}>
            <Text style={styles.lightText}>Display Name:</Text>
            <NameBox name={user.name} />
            <Text style={styles.lightText}>Username (Unique Login ID):</Text>
            <NameBox name={user.username} />
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={[styles.lightText, { marginTop: 2 }]}>County:</Text>
              <InfoButtonCounty />
            </View>
            <CountyBox county={user.county} />
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={[styles.lightText, { marginTop: 2 }]}>
                Account Type:
              </Text>
              <InfoButtonAccount />
            </View>
            <TypeBox accountType={toTitleCase(user.member_type)} />
            <LocationBox
              district={locationInfo.district}
              region={locationInfo.region}
            />
            <TouchableOpacity
              style={styles.editButtonContainer}
              onPress={() => setIsEditing(true)}
            >
              <Text style={styles.editButtonText}>Edit Information</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* County Selection Modal */}
        <Modal
          visible={showCountyModal}
          animationType="slide"
          transparent={true}
          statusBarTranslucent={true}
          onRequestClose={() => setShowCountyModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select County</Text>
                <TouchableOpacity onPress={() => setShowCountyModal(false)}>
                  <Text style={styles.modalCloseButton}>✕</Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalScrollView}>
                {NC_COUNTIES.map((county) => (
                  <TouchableOpacity
                    key={county}
                    style={[
                      styles.countyOption,
                      editingCounty === county && styles.selectedCountyOption,
                    ]}
                    onPress={() => handleCountySelect(county)}
                  >
                    <Text
                      style={[
                        styles.countyOptionText,
                        editingCounty === county &&
                          styles.selectedCountyOptionText,
                      ]}
                    >
                      {county}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    width: "92%",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
  },
  lightText: {
    color: "#666",
    fontSize: 14,
  },
  editContainer: {
    gap: 15,
  },
  infoContainer: {
    gap: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  dropdownButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownArrow: {
    fontSize: 12,
    color: "#666",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#f8f8f8",
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#666",
    fontSize: 16,
    fontWeight: "600",
  },
  saveButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#007AFF",
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  editButtonContainer: {
    marginTop: 15,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#007AFF",
    alignItems: "center",
  },
  editButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    width: "90%",
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  modalCloseButton: {
    fontSize: 18,
    color: "#666",
    padding: 5,
  },
  modalScrollView: {
    maxHeight: 400,
  },
  countyOption: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  selectedCountyOption: {
    backgroundColor: "#007AFF",
  },
  countyOptionText: {
    fontSize: 16,
    color: "#333",
  },
  selectedCountyOptionText: {
    color: "#fff",
  },
});

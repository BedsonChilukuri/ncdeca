import React from "react";
import {
  View,
  StyleSheet,
  Text,
  Alert,
  TouchableOpacity,
  ScrollView,
  Linking,
} from "react-native";
import AccountInfo from "@/components/DECA UI/AccountPage/account-info"; // Adjust the import path as necessary
import { SafeAreaView } from "react-native-safe-area-context";
import { StorageService } from "@/utils/storage";
import { useRouter } from "expo-router";
import { IconSymbol } from "@/components/ui/IconSymbol";
import GeneralBackground from "@/components/GeneralBackground";
import NahVal from "@/components/TrapezoidHeader";
import { deleteCurrentUser } from "@/api/user";

export default function GradientBackground() {
  const router = useRouter();
  const resetOnboarding = async () => {
    Alert.alert(
      "Reset Onboarding",
      "This will reset your onboarding progress and take you back to the beginning. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await StorageService.resetOnboarding();
            await StorageService.clearAuthData(); // Clear authentication data as well
            router.replace("/onboarding" as any);
          },
        },
      ],
    );
  };

  const logOut = async () => {
    Alert.alert(
      "Log Out",
      "This will log you out and send you back to the onboarding process. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            await StorageService.resetOnboarding();
            await StorageService.clearAuthData(); // Clear authentication data as well
            router.replace("/onboarding" as any);
          },
        },
      ],
    );
  };

  const deleteAccount = async () => {
    Alert.alert(
      "Delete Account",
      "This will permanently delete your account and all associated data. This action cannot be undone. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            // Second confirmation
            Alert.alert(
              "Confirm Deletion",
              "Are you absolutely sure you want to delete your account? This is permanent and cannot be reversed.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Yes, Delete My Account",
                  style: "destructive",
                  onPress: async () => {
                    const success = await deleteCurrentUser();
                    if (success) {
                      // Navigate to onboarding after successful deletion
                      router.replace("/onboarding" as any);
                    } else {
                      Alert.alert(
                        "Error",
                        "Failed to delete account. Please try again later.",
                        [{ text: "OK" }],
                      );
                    }
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <GeneralBackground />

      {/* Scrollable content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
      >
        <NahVal title="Account Info" />

        <View style={styles.list}>
          {/* Uncomment if you want to show image */}
          {/* <Image
            source={require("@/assets/images/nc_bg.png")}
            style={{
              width: "92%",
              height: 200,
              borderRadius: 20,
              marginBottom: 10,
            }}
            contentFit="cover"
          /> */}

          <AccountInfo />

          <View className="flex-row gap-x-5">
            <TouchableOpacity
              className="flex-row items-center justify-between bg-white mt-10 px-4 py-3 rounded-2xl shadow-sm active:opacity-80"
              onPress={resetOnboarding}
            >
              <Text className="text-stone-900 text-base font-medium">
                Reset App Data
              </Text>
              <IconSymbol name="chevron.right" color="#1c1917" size={20} />
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center justify-between bg-white mt-10 px-4 py-3 rounded-2xl shadow-sm active:opacity-80"
              onPress={logOut}
            >
              <Text className="text-stone-900 text-base font-medium">
                Log out
              </Text>
              <IconSymbol name="chevron.right" color="#1c1917" size={20} />
            </TouchableOpacity>
          </View>
          <View className="flex flex-row gap-x-5">
            <TouchableOpacity
              className="flex-row items-center justify-between bg-white mt-5 px-4 py-3 rounded-2xl shadow-sm active:opacity-80"
              onPress={() => {
                Linking.openURL("https://hiant.tech/deca/privacy");
              }}
            >
              <Text className="text-stone-900 text-base font-medium">
                Privacy Policy
              </Text>
              <IconSymbol name="chevron.right" color="#1c1917" size={20} />
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center justify-between bg-red-50 mt-5 px-4 py-3 rounded-2xl shadow-sm active:opacity-80 border border-red-200"
              onPress={deleteAccount}
            >
              <Text className="text-red-600 text-base font-medium">
                Delete Account
              </Text>
              <IconSymbol name="trash" color="#dc2626" size={20} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 30,
    paddingHorizontal: 2,
  },
  header: {
    width: "100%",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  headerText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "black",
    paddingHorizontal: 8,
    marginLeft: 5,
  },
  list: {
    width: "100%",
    justifyContent: "flex-start",
    alignItems: "center",
    marginBottom: 30,
  },
  settingsContainer: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    width: "92%",
    marginTop: 8,
  },
});

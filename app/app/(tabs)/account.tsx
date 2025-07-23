import React from "react";
import {
  View,
  StyleSheet,
  Text,
  Alert,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AccountInfo from "@/components/DECA UI/AccountPage/account-info"; // Adjust the import path as necessary
import { SafeAreaView } from "react-native-safe-area-context";
import { StorageService } from "@/utils/storage";
import { useRouter } from "expo-router";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Image } from "expo-image";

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

  return (
    <SafeAreaView style={styles.background}>
      <View>
        <Text className="text-3xl mx-auto font-bold p-2">Account</Text>
      </View>
      <LinearGradient
        colors={["rgba(0, 114, 206, 0.2)", "#F2F0EF"]}
        start={{ x: 0, y: -0.2 }}
        end={{ x: 0, y: 1 }}
        style={styles.container}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.list}>
            <Image
              source={require("@/assets/images/nc_bg.png")}
              style={{
                width: "92%",
                height: 200,
                borderRadius: 20,
                marginBottom: 10,
              }}
              contentFit="cover"
            />
            <AccountInfo />
            <View
              className="bg-white w-[92%] mt-2"
              style={styles.settingsContainer}
            >
              <View>
                <TouchableOpacity
                  className="flex-row justify-between items-center"
                  onPress={resetOnboarding}
                >
                  <Text className="text-stone-900 text-lg">Reset App Data</Text>
                  <IconSymbol name={"chevron.right"} color={"#1c1917"} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "#FFFFFF", // White base behind transparent gradient
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 20,
    paddingBottom: 30, // Add bottom padding for better spacing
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
  },
  userDataContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  text: {
    color: "#000",
    fontSize: 24,
    fontFamily: "Figtree",
    fontWeight: "600",
    textAlign: "left",
  },
  list: {
    width: "100%",
    justifyContent: "flex-start",
    alignItems: "center",
    marginBottom: 30,
  },
  header: {
    width: "100%",
    paddingHorizontal: 6, // or whatever spacing you want from left edge
    alignItems: "flex-start",
    marginBottom: 5, // spacing before the next centered element
  },
});

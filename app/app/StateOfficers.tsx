import React from "react";
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Spacer from "@/components/DECA UI/Spacer";
import Toolbox from "@/components/DECA UI/HomePage/toolbox";
import BannerButton from "@/components/DECA UI/BannerButton";
import WeeklySpotlightCard from "@/components/DECA UI/HomePage/spotlight";
import QuickLinks from "@/components/DECA UI/HomePage/quick-links";
import LinkGrid from "@/components/DECA UI/LinkGrid";
import GeneralBackground from "@/components/GeneralBackground";
import SimpleTrapezoidHeader from "@/components/TrapezoidHeader";
import NahVal from "@/components/TrapezoidHeader";
import { useRouter } from "expo-router";
import OfficerBio from "@/components/OfficerBio";
import OfficerList from "@/components/OfficerList";

export default function StateOfficers() {
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <GeneralBackground />
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-opacity-0">
        <TouchableOpacity
          onPress={() => router.back()}
          className="mr-4 p-2 float-start"
        >
          <Text className="text-[#0072ce] text-xl font-semibold">Back</Text>
        </TouchableOpacity>
        <Text className="text-3xl font-bold text-black"></Text>
      </View>

      {/* Scrollable content container - transparent background */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        style={{ flex: 1 }}
      >
        <NahVal title="State Officers" />
        <OfficerList />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: 20,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  headerText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "black",
    paddingHorizontal: 8,
    marginLeft: -5,
    marginBottom: 10,
  },
  list: {
    width: "100%",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  bottomLine: {
    height: 1,
    marginTop: 40,
    backgroundColor: "white",
    width: "100%",
  },
});

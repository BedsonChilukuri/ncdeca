import React from "react";
import { View, StyleSheet, Text, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView, SafeAreaInsetsContext } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import Spacer from "@/components/DECA UI/Spacer";
import Toolbox from "@/components/DECA UI/HomePage/toolbox";
import BannerButton from "@/components/DECA UI/BannerButton";
import WeeklySpotlightCard from "@/components/DECA UI/HomePage/spotlight";
import QuickLinks from "@/components/DECA UI/HomePage/quick-links";
import OnboardingReset from "@/components/DECA UI/Onboarding";
import LinkGrid from "@/components/DECA UI/LinkGrid";

export default function GradientBackground() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      {/* Full background gradient fixed */}
      <LinearGradient
        colors={["#2b83baff", "#0072CE", "#48b4f7ff"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Another fixed gradient overlay (optional, or you can combine with above) */}
      <LinearGradient
        colors={["#87CEFA", "#0072CE", "#0072CE"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}  // <-- Fill the whole screen, fixed
      />

      {/* Scrollable content container - transparent background */}
      <ScrollView contentContainerStyle={styles.scrollContent} style={{ flex: 1 }}>
        <View style={{ width: "100%", alignItems: "flex-start" }}>
          <Text style={styles.headerText}>Home</Text>
        </View>

        <View style={styles.list}>
          <WeeklySpotlightCard />
          <Toolbox />
          <BannerButton
            imageSource={require("@/assets/images/state-board2.png")}
            title="Meet Your State Officers!"
          />
          <QuickLinks />
          <Spacer />
          <LinkGrid />
          {/*<OnboardingReset />*/}
        </View>
        <View style={styles.bottomLine} />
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
    color: "white",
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


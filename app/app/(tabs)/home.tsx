import React from "react";
import { View, StyleSheet, Text, ScrollView } from "react-native";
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
import { useRouter } from 'expo-router'

export default function Home() {
  const router = useRouter();

  const handleStateOfficerPress = () => {
    console.log('Navigating to state officers');
    router.push({
      pathname: "/StateOfficers",
    });
  };
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <GeneralBackground />

      {/* Scrollable content container - transparent background */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        style={{ flex: 1 }}
      >

        <NahVal title="Home" />

        <View style={styles.list}>
          <WeeklySpotlightCard />
          <Toolbox />
          <BannerButton
            imageSource={require("@/assets/images/state-board2.png")}
            title="Meet Your State Officers!"
            onPress={handleStateOfficerPress}
          />
          <QuickLinks />
          <Spacer />
          <LinkGrid />
        </View>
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

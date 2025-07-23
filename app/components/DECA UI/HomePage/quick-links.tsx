import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { useFonts } from "expo-font";

export default function QuickLinks() {
  const [fontsLoaded] = useFonts({
    Figtree: require("../../../assets/fonts/Figtree.ttf"),
  });

  if (!fontsLoaded) {
    return null; // Render nothing until fonts are loaded
  }

  return (
    <View
      style={[styles.circle, { flexDirection: "row" }]}
      className="h-20 w-[90%]"
    >
      <Text style={styles.nameText}>Quick Links</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    // Shadow for Android
    elevation: 5,
    marginBottom: 10,
  },
  nameText: {
    color: "#000000",
    fontSize: 24,
    fontWeight: "600",
    fontFamily: "Figtree",
  },
});

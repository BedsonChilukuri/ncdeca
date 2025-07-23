import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { useFonts } from "expo-font";

export default function NameTag({ name }: { name: string }) {
  const [fontsLoaded] = useFonts({
    Figtree: require("../../../assets/fonts/Figtree.ttf"),
  });

  if (!fontsLoaded) {
    return null; // Render nothing until fonts are loaded
  }

  return (
    <View style={[styles.circle]} className="w-[92%] h-16">
      <Text style={styles.nameText}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderRadius: 24,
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

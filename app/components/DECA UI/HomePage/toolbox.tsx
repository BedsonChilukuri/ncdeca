import React from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  Text,
  TouchableOpacity,
  Linking,
} from "react-native";
import { useFonts } from "expo-font";
import { FontAwesome5, FontAwesome } from "@expo/vector-icons";

export default function Toolbox() {
  const { width, height } = Dimensions.get("window");
  const nametagHeight = height * 0.075; // Adjust height as needed

  const [fontsLoaded] = useFonts({
    Figtree: require("../../../assets/fonts/Figtree.ttf"),
  });

  if (!fontsLoaded) {
    return null; // Render nothing until fonts are loaded
  }
  const quickLink =
    "https://ncdeca.org/wp-content/uploads/2024/08/The-NC-DECA-Toolbox.pdf";

  return (
    <TouchableOpacity
      onPress={() => Linking.openURL(quickLink)}
      style={[
        styles.circle,
        { width: "100%", height: nametagHeight, flexDirection: "row" },
      ]}
    >
      <FontAwesome5 name="crown" size={25} color="#00000" />
      <View style={{ width: width * 0.025 }} />
      <Text style={styles.nameText}>NC DECA Toolbox</Text>
      <View style={{ width: width * 0.05 }} />
      <FontAwesome name="arrow-right" size={15} color="#00000" />
    </TouchableOpacity>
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

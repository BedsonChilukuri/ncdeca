import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Linking,
} from "react-native";
import { useFonts } from "expo-font";
import { FontAwesome } from "@expo/vector-icons";
import { BlurView } from "expo-blur";

const LinkButton = ({
  quickLink,
  title,
  icon,
}: {
  quickLink: string;
  title: string;
  icon: string;
}) => {
  const { width, height } = Dimensions.get("window");
  const [fontsLoaded] = useFonts({
    Figtree: require("@/assets/fonts/Figtree.ttf"),
  });

  const boxHeight = height * 0.1;
  const boxWidth = width * 0.4;

  if (!fontsLoaded) return null;

  return (
    <TouchableOpacity onPress={() => Linking.openURL(quickLink)}>
      <View style={[styles.card, { width: boxWidth }]}>
        <BlurView intensity={10} tint="light" style={styles.blurContainer}>
          <View style={[styles.background, { height: boxHeight }]}>
            <FontAwesome
              name={icon}
              size={70}
              color="#FFFFFF"
              style={styles.icon}
            />
          </View>

          <View style={styles.textContainer}>
            <Text
              style={[
                styles.title,
                {
                  textShadowColor: "#000",
                  textShadowRadius: 2,
                },
              ]}
            >
              {title}
            </Text>
          </View>
        </BlurView>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    aspectRatio: 1,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderColor: "rgba(255, 255, 255, 0.4)",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 16,
  },
  blurContainer: {
    flex: 1,
    borderRadius: 20,
    padding: 8,
    overflow: "hidden",
    justifyContent: "space-between",
  },
  background: {
    backgroundColor: "rgba(0, 114, 206, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  textContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    position: "relative",
    // Add these properties for the outline effect
    textShadowColor: "#0072CE",
    textShadowRadius: 8,
    textShadowOffset: {
      width: 1,
      height: 1,
    },
  },
  icon: {
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
});

export default LinkButton;

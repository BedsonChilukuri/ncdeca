import React from "react";
import { StyleSheet, ImageBackground } from "react-native";

export default function ProfilePhoto() {
  return (
    <ImageBackground
      source={require("../../../assets/images/nc_bg.png")}
      style={[styles.rectangle]}
      className="w-[92%] h-[25%]"
      imageStyle={{ borderRadius: 20 }}
    ></ImageBackground>
  );
}

const styles = StyleSheet.create({
  rectangle: {
    justifyContent: "center",
    alignItems: "center",
    opacity: 1,
    marginBottom: 10,
  },
  circle: {
    borderRadius: 100,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  circleImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
});

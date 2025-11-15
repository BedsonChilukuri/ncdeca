import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet } from "react-native";

/**
 * DECA-brand bright background
 * – Core blue  : #0072CE  (PMS 285 C)
 * – Light blue : #5AB3FF (40 % tint of core blue)
 * – Pale blue  : #E6F3FF (10 % tint)
 * – Soft gold  : #E8DCC8 (20 % tint of metallic-gold #85754E)   ← subtle accent
 */
export default function GeneralBackground() {
  return (
    <LinearGradient
      colors={["#E6F3FF", "#5AB3FF", "#0072CE", "#E8DCC8"]}
      locations={[0, 0.35, 0.75, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFill}
    />
  );
}

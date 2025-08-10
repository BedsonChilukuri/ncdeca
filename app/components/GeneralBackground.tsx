import { LinearGradient } from "expo-linear-gradient";
import { View, StyleSheet } from "react-native";

export default function GeneralBackground() {
    return (
        <>
            <View className="bg-white" style={StyleSheet.absoluteFill} />
        
              {/* Full background gradient fixed */}
              <LinearGradient
                colors={["#2b83b22", "#0072CE22", "#48b4f722"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
        
              {/* Another fixed gradient overlay (optional, or you can combine with above) */}
              <LinearGradient
                colors={["#87CEFA22", "#0072CE22", "#0072CE22"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFill}  // <-- Fill the whole screen, fixed
              />
        </>
    )
}
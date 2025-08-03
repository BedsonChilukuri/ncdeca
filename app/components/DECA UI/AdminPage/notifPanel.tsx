import React from "react";
import { View, Text, SafeAreaView, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { useFonts } from "expo-font";

export default function NotificationPanel({ onCreatePress }) {
    const [fontsLoaded] = useFonts({
        "Figtree-Bold": require("@/assets/fonts/Figtree.ttf"),
    });

    if (!fontsLoaded) {
        return null; // Or a spinner/loading placeholder here
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <Text style={styles.title}>Notification Panel</Text>
                <Text style={styles.subtitle}>
                    Create and send notifications to your audience quickly and easily.
                </Text>

                <TouchableOpacity style={styles.button} onPress={onCreatePress} activeOpacity={0.7}>
                    <Text style={styles.buttonText}>Create Notification</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

// Responsive styles
const { width } = Dimensions.get("window");
const horizontalPadding = width * 0.05; // 5% horizontal padding

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#fff",
    },
    container: {
        flex: 1,
        paddingHorizontal: horizontalPadding,
        paddingVertical: 24,
        justifyContent: "center",
        alignItems: "center",
    },
    title: {
        fontFamily: "Figtree-Bold",
        fontSize: 28,
        color: "#000",
        marginBottom: 12,
        textAlign: "center",
    },
    subtitle: {
        fontFamily: "Figtree-Bold",
        fontSize: 16,
        color: "#444",
        marginBottom: 32,
        textAlign: "center",
        lineHeight: 22,
    },
    button: {
        backgroundColor: "#539df3",
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 30,
        minWidth: "60%",
        shadowColor: "#539df3",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 6, // For Android shadow
    },
    buttonText: {
        fontFamily: "Figtree-Bold",
        fontSize: 18,
        color: "#fff",
        textAlign: "center",
    },
});

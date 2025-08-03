import React from "react";
import {
    View,
    StyleSheet,
    Text,
    Alert,
    TouchableOpacity,
    ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AccountInfo from "@/components/DECA UI/AccountPage/account-info"; // Adjust the import path as necessary
import { SafeAreaView } from "react-native-safe-area-context";
import { StorageService } from "@/utils/storage";
import { useRouter } from "expo-router";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Image } from "expo-image";
import MaskedView from '@react-native-masked-view/masked-view';


export default function GradientBackground() {
    const router = useRouter();
    const resetOnboarding = async () => {

        return (
            <SafeAreaView style={{ flex: 1 }}>
                {/* Fixed background gradients */}
                <LinearGradient
                    colors={["#2b83baff", "#0072CE", "#48b4f7ff"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                />
                <LinearGradient
                    colors={["#87CEFA", "#0072CE", "#0072CE"]}
                    locations={[0, 0.5, 1]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />

                {/* Scrollable content */}
                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={styles.scrollContent}
                >
                    <View style={styles.header}>
                        <Text style={styles.headerText}>Account</Text>
                    </View>

                    <View style={styles.list}>
                        {/* Uncomment if you want to show image */}
                        {/* <Image
            source={require("@/assets/images/nc_bg.png")}
            style={{
              width: "92%",
              height: 200,
              borderRadius: 20,
              marginBottom: 10,
            }}
            contentFit="cover"
          /> */}

                        <AccountInfo />

                        <View>
                            <TouchableOpacity
                                className="flex-row items-center justify-between bg-white mt-10 px-4 py-3 rounded-2xl shadow-sm active:opacity-80"
                                onPress={resetOnboarding}
                            >
                                <Text className="text-stone-900 text-base font-medium">Reset App Data</Text>
                                <IconSymbol name="chevron.right" color="#1c1917" size={20} />
                            </TouchableOpacity>

                        </View>
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    const styles = StyleSheet.create({
        scrollContent: {
            paddingTop: 10,
            paddingBottom: 30,
            paddingHorizontal: 2,
        },
        header: {
            width: "100%",
            alignItems: "flex-start",
            marginBottom: 12,
        },
        headerText: {
            fontSize: 32,
            fontWeight: "bold",
            color: "white",
            paddingHorizontal: 8,
            marginLeft: 5,
        },
        list: {
            width: "100%",
            justifyContent: "flex-start",
            alignItems: "center",
            marginBottom: 30,
        },
        settingsContainer: {
            padding: 16,
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 5,
            width: "92%",
            marginTop: 8,
        },
    })
};

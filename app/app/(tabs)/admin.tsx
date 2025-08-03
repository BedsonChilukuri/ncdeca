import React, { useState } from "react";
import {
    View,
    StyleSheet,
    Text,
    ScrollView,
    SafeAreaView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import NotificationPanel from "@/components/DECA UI/AdminPage/notifPanel";
import CreateNotificationModal from "@/components/DECA UI/AdminPage/notificationModal";
import { useRouter } from "expo-router";
import { Image } from "expo-image";

export default function GradientBackground() {
    const router = useRouter();
    const [modalVisible, setModalVisible] = useState(false);

    // Open modal when create pressed
    const handleCreatePress = () => setModalVisible(true);

    // Handle modal submit
    const handleSubmitNotification = (notification) => {
        console.log("Notification to send:", notification);
        setModalVisible(false);
        // TODO: Add backend submission logic here
    };

    // Handle modal cancel
    const handleCancelModal = () => setModalVisible(false);

    return (
        <SafeAreaView style={{ flex: 1 }}>
            {/* Background gradients */}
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

            <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Text style={styles.headerText}>Admin Panel</Text>
                </View>

                <View style={styles.list}>
                    <Image
                        source={require("@/assets/images/nc_bg.png")}
                        style={{
                            width: "105%",
                            height: 200,
                            borderRadius: 20,
                            marginBottom: 10,
                        }}
                        contentFit="cover"
                    />

                    {/* Pass the create press handler */}
                    <NotificationPanel onCreatePress={handleCreatePress} />
                </View>
            </ScrollView>

            {/* Modal Component */}
            <CreateNotificationModal
                visible={modalVisible}
                onSubmit={handleSubmitNotification}
                onCancel={handleCancelModal}
            />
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
});

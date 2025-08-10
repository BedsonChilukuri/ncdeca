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
import { Image } from "expo-image";
import GeneralBackground from "@/components/GeneralBackground";

export default function GradientBackground() {
    const [modalVisible, setModalVisible] = useState(false);

    // Open modal when create pressed
    const handleCreatePress = () => setModalVisible(true);

    // Handle modal submit
    const handleSubmitNotification = (notification: any) => {
        console.log("Notification to send:", notification);
        setModalVisible(false);
        // TODO: Add backend submission logic here
    };

    // Handle modal cancel
    const handleCancelModal = () => setModalVisible(false);

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <GeneralBackground />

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
            {/* <CreateNotificationModal
                visible={modalVisible}
                onSubmit={handleSubmitNotification}
                onCancel={handleCancelModal}
            /> */}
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
        color: "black",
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

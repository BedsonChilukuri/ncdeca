import React from "react";
import { View, StyleSheet, Text, ScrollView } from "react-native";
import NotificationPanel from "@/components/DECA UI/AdminPage/notifPanel";
import { Image } from "expo-image";
import GeneralBackground from "@/components/GeneralBackground";
import { SafeAreaView } from "react-native-safe-area-context";

export default function GradientBackground() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <GeneralBackground />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
      >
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
          <NotificationPanel />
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

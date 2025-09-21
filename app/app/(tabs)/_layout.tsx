import { FontAwesome5 } from "@expo/vector-icons";
import { useSegments } from "expo-router";
import { TabList, Tabs, TabSlot, TabTrigger } from "expo-router/ui";
import React, { useState, useEffect } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { getCurrentUser } from "@/api/user";
import "@/global.css";

export default function TabLayout() {
  const segments = useSegments();
  const currentTab = segments[1]; // Get the current tab from segments
  const [showAdminTab, setShowAdminTab] = useState(false);

  useEffect(() => {
    const checkUserPermissions = async () => {
      try {
        const userData = await getCurrentUser();
        if (
          userData &&
          (userData.member_type === "state_advisor" ||
            userData.member_type === "officer")
        ) {
          setShowAdminTab(true);
        } else {
          setShowAdminTab(false);
        }
      } catch (error) {
        console.error("Error checking user permissions:", error);
        setShowAdminTab(false);
      }
    };

    checkUserPermissions();
  }, []);

  return (
    <Tabs>
      <TabSlot />
      <TabList asChild>
        <View className="absolute bottom-0 w-full h-24 flex flex-row justify-center px-4 pt-3 pb-10 bg-white items-center rounded-3xl">
          <TabTrigger name="home" href="/(tabs)/home" reset="always" asChild>
            <TouchableOpacity
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
              activeOpacity={1}
            >
              {currentTab === "home" || currentTab === undefined ? (
                <View className="bg-[rgba(83,157,243,0.37)] px-3 py-2 rounded-full flex items-center gap-1.5 flex-row">
                  <FontAwesome5
                    name="home"
                    color="#539df3"
                    style={{ overflow: "hidden" }}
                    size={20}
                  />
                  <Text className="text-xs leading-4 font-medium font-[Poppins-Medium] text-[#539df3] text-left">
                    Home
                  </Text>
                </View>
              ) : (
                <FontAwesome5
                  name="home"
                  color="#484C52"
                  style={{ maxWidth: "100%", overflow: "hidden" }}
                  size={24}
                />
              )}
            </TouchableOpacity>
          </TabTrigger>
          <TabTrigger name="notifications" href="/(tabs)/notifications" asChild>
            <TouchableOpacity
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
              activeOpacity={1}
            >
              {currentTab === "notifications" ? (
                <View className="bg-[rgba(83,157,243,0.37)] px-2 py-2 rounded-full flex items-center gap-1.5 flex-row">
                  <FontAwesome5
                    name="bell"
                    color="#539df3"
                    style={{ overflow: "hidden" }}
                    size={20}
                  />
                  <Text className="text-xs leading-4 font-medium font-[Poppins-Medium] text-[#539df3] text-left">
                    Notifications
                  </Text>
                </View>
              ) : (
                <FontAwesome5
                  name="bell"
                  color="#484C52"
                  style={{ maxWidth: "100%", overflow: "hidden" }}
                  size={20}
                />
              )}
            </TouchableOpacity>
          </TabTrigger>
          <TabTrigger name="tags" href="/(tabs)/tags" asChild>
            <TouchableOpacity
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
              activeOpacity={1}
            >
              {currentTab === "tags" ? (
                <View className="bg-[rgba(83,157,243,0.37)] px-3 py-2 rounded-full flex items-center gap-1.5 flex-row">
                  <FontAwesome5
                    name="tags"
                    color="#539df3"
                    style={{ overflow: "hidden" }}
                    size={20}
                  />
                  <Text className="text-xs leading-4 font-medium font-[Poppins-Medium] text-[#539df3] text-left">
                    Tags
                  </Text>
                </View>
              ) : (
                <FontAwesome5
                  name="tags"
                  color="#484C52"
                  style={{ maxWidth: "100%", overflow: "hidden" }}
                  size={20}
                />
              )}
            </TouchableOpacity>
          </TabTrigger>
          <TabTrigger name="account" href="/(tabs)/account" asChild>
            <TouchableOpacity
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
              activeOpacity={1}
            >
              {currentTab === "account" ? (
                <View className="bg-[rgba(83,157,243,0.37)] px-3 py-2 rounded-full flex items-center gap-1.5 flex-row">
                  <FontAwesome5
                    name="user"
                    color="#539df3"
                    style={{ overflow: "hidden" }}
                    size={20}
                  />
                  <Text className="text-xs leading-4 font-medium font-[Poppins-Medium] text-[#539df3] text-left">
                    Account
                  </Text>
                </View>
              ) : (
                <FontAwesome5
                  name="user"
                  color="#484C52"
                  style={{ maxWidth: "100%", overflow: "hidden" }}
                  size={20}
                />
              )}
            </TouchableOpacity>
          </TabTrigger>
          <TabTrigger
            name="admin"
            href="/(tabs)/admin"
            style={{ display: showAdminTab ? "flex" : "none" }}
            asChild
          >
            <TouchableOpacity
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
              activeOpacity={1}
            >
              {currentTab === "admin" ? (
                <View className="bg-[rgba(83,157,243,0.37)] px-3 py-2 rounded-full flex items-center gap-1.5 flex-row">
                  <FontAwesome5
                    name="user-lock"
                    color="#539df3"
                    style={{ overflow: "hidden" }}
                    size={20}
                  />
                  <Text className="text-xs leading-4 font-medium font-[Poppins-Medium] text-[#539df3] text-left">
                    Admin
                  </Text>
                </View>
              ) : (
                <FontAwesome5
                  name="user-lock"
                  color="#484C52"
                  style={{ maxWidth: "100%", overflow: "hidden" }}
                  size={20}
                />
              )}
            </TouchableOpacity>
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

import { IconSymbol } from "@/components/ui/IconSymbol";
import { useSegments } from "expo-router";
import { TabList, Tabs, TabSlot, TabTrigger } from "expo-router/ui";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import "@/global.css";

// This file is a combination of poor documentation, a couple hours losing sleep
// and what I can only assume to be the graceful hand of God - This "expo-router/ui" bs
// ah Tab system is going to be the end of me. I would clean this up, but for some reason
// this exact configuration is the only thing that works. Too many Views or some bs and
// it decides to break
//
// - Trevor

export default function TabLayout() {
  const segments = useSegments();
  const currentTab = segments[1]; // Get the current tab from segments

  return (
    <Tabs>
      <TabSlot />
      <TabList asChild>
        <View className="absolute bottom-0 w-full h-20 flex flex-row justify-center px-4 pt-3 pb-6 bg-white items-center rounded-3xl">
          <TabTrigger name="home" href="/(tabs)/home" reset="always" asChild>
            <TouchableOpacity
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {currentTab === "home" || currentTab === undefined ? (
                <View className="bg-[rgba(83,157,243,0.37)] px-3 py-2 rounded-full flex items-center gap-1.5 flex-row">
                  <IconSymbol
                    name="house.fill"
                    color="#539df3"
                    style={{ overflow: "hidden" }}
                    size={24}
                  />
                  <Text className="text-xs leading-4 font-medium font-[Poppins-Medium] text-[#539df3] text-left">
                    Home
                  </Text>
                </View>
              ) : (
                <IconSymbol
                  name="house.fill"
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
            >
              {currentTab === "notifications" ? (
                <View className="bg-[rgba(83,157,243,0.37)] px-3 py-2 rounded-full flex items-center gap-1.5 flex-row">
                  <IconSymbol
                    name="bell.fill"
                    color="#539df3"
                    style={{ overflow: "hidden" }}
                    size={24}
                  />
                  <Text className="text-xs leading-4 font-medium font-[Poppins-Medium] text-[#539df3] text-left">
                    Notifications
                  </Text>
                </View>
              ) : (
                <IconSymbol
                  name="bell.fill"
                  color="#484C52"
                  style={{ maxWidth: "100%", overflow: "hidden" }}
                  size={24}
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
            >
              {currentTab === "tags" ? (
                <View className="bg-[rgba(83,157,243,0.37)] px-3 py-2 rounded-full flex items-center gap-1.5 flex-row">
                  <IconSymbol
                    name="tag.fill"
                    color="#539df3"
                    style={{ overflow: "hidden" }}
                    size={24}
                  />
                  <Text className="text-xs leading-4 font-medium font-[Poppins-Medium] text-[#539df3] text-left">
                    Notifications
                  </Text>
                </View>
              ) : (
                <IconSymbol
                  name="tag.fill"
                  color="#484C52"
                  style={{ maxWidth: "100%", overflow: "hidden" }}
                  size={24}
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
            >
              {currentTab === "account" ? (
                <View className="bg-[rgba(83,157,243,0.37)] px-3 py-2 rounded-full flex items-center gap-1.5 flex-row">
                  <IconSymbol
                    name="person.fill"
                    color="#539df3"
                    style={{ overflow: "hidden" }}
                    size={24}
                  />
                  <Text className="text-xs leading-4 font-medium font-[Poppins-Medium] text-[#539df3] text-left">
                    Account
                  </Text>
                </View>
              ) : (
                <IconSymbol
                  name="person.fill"
                  color="#484C52"
                  style={{ maxWidth: "100%", overflow: "hidden" }}
                  size={24}
                />
              )}
            </TouchableOpacity>
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

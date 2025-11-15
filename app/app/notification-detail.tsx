import { Tag } from "@/api/user";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as React from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GeneralBackground from "@/components/ui/GeneralBackground";
import { SelectableText } from "@/components/ui/SelectableText";

// TypeScript type based on the Go server struct
type Notification = {
  id: string;
  title: string;
  detail: string;
  description: string;
  icon?: string;
  sender_name: string;
  created_at: string;
  tags: Tag[];
  districts?: string[];
};

export default function NotificationDetail() {
  const params = useLocalSearchParams();
  const router = useRouter();

  // Parse the notification data from route params
  const notification: Notification = React.useMemo(() => {
    try {
      return JSON.parse(params.notification as string);
    } catch (error) {
      console.error("Error parsing notification data:", error);
      return {
        id: "",
        title: "Error",
        detail: "Failed to load notification",
        description: "There was an error loading this notification.",
        sender_name: "System",
        created_at: new Date().toISOString(),
        tags: [],
      };
    }
  }, [params.notification]);

  // Helper function to add spoofed district tags for display
  const getDisplayTags = (notification: Notification) => {
    const displayTags = [...notification.tags];

    // Add spoofed district tags if the notification has districts
    if (notification.districts && notification.districts.length > 0) {
      notification.districts.forEach((district) => {
        displayTags.push({
          id: `district-${district}`,
          name: district,
          color: "0072ce", // Blue color for district tags
          created_at: new Date().toISOString(),
        });
      });
    }

    return displayTags;
  };

  // Helper function to format the created_at timestamp
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60),
    );

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const formatFullDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["left", "top", "right"]}>
      <GeneralBackground />

      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-opacity-0">
        <TouchableOpacity
          onPress={() => router.back()}
          className="mr-4 p-2 float-start"
        >
          <Text className="text-[#0072ce] text-xl font-semibold">Back</Text>
        </TouchableOpacity>
        <Text className="text-3xl font-bold text-black"></Text>
      </View>

      <ScrollView className="flex-1 px-4">
        {/* Main Content Card */}
        <View className="bg-white rounded-xl p-6 shadow-lg mx-2 mt-4">
          <View className="flex-row items-start gap-x-4 mb-4">
            {/* DECA Diamond Image */}
            <Image
              source={require("../assets/images/deca-diamond.jpg")}
              width={60}
              height={60}
              className="w-16 h-16 rounded-lg"
            />

            {/* Header Info */}
            <View className="flex-1">
              <Text className="text-2xl font-bold text-black mb-2">
                {notification.title}
              </Text>

              <Text className="text-lg font-semibold text-gray-700 mb-2">
                {notification.detail}
              </Text>
            </View>
          </View>

          {/* Tags */}
          <View className="flex-row flex-wrap gap-x-2 gap-y-2 mb-3">
            {getDisplayTags(notification).map((tag, index) => (
              <View
                key={tag.id || index}
                className={`px-3 py-1 rounded-full`}
                style={{ backgroundColor: `#${tag.color}` }}
              >
                <Text className="text-white text-sm font-semibold">
                  {tag.name}
                </Text>
              </View>
            ))}
          </View>

          {/* Description */}
          <View className="border-t border-gray-200 pt-4">
            <Text className="text-lg font-semibold text-black mb-2">
              Description
            </Text>
            <SelectableText className="text-base text-gray-700 leading-6 mb-4">
              {notification.description}
            </SelectableText>
          </View>

          {/* Metadata */}
          <View className="border-t border-gray-200 pt-4 gap-y-3">
            <View>
              <Text className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                From
              </Text>
              <Text className="text-base text-gray-800">
                {notification.sender_name}
              </Text>
            </View>

            <View>
              <Text className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                Sent
              </Text>
              <Text className="text-base text-gray-800">
                {formatFullDate(notification.created_at)}
              </Text>
              <Text className="text-sm text-gray-500">
                ({formatTime(notification.created_at)})
              </Text>
            </View>

            {/* <View>
                                <Text className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                                    Notification ID
                                </Text>
                                <Text className="text-xs text-gray-600 font-mono">
                                    {notification.id}
                                </Text>
                            </View> */}
          </View>
        </View>

        {/* Action Buttons */}
        {/* <View className="px-2 py-6 space-y-3">
                        <TouchableOpacity 
                            className="bg-[#0072ce] rounded-xl py-4 px-6"
                            onPress={() => {
                                // Add mark as read functionality here
                                console.log("Mark as read:", notification.id);
                            }}
                        >
                            <Text className="text-white text-center text-lg font-semibold">
                                Mark as Read
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            className="bg-gray-100 rounded-xl py-4 px-6"
                            onPress={() => {
                                // Add archive functionality here
                                console.log("Archive notification:", notification.id);
                            }}
                        >
                            <Text className="text-gray-700 text-center text-lg font-semibold">
                                Archive
                            </Text>
                        </TouchableOpacity>
                    </View> */}
      </ScrollView>
    </SafeAreaView>
  );
}

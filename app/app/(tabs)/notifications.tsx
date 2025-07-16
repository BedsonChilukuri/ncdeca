import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import * as React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// TypeScript type based on the Go server struct
type Notification = {
    id: string; // UUID as string in TypeScript
    title: string;
    detail: string;
    description: string;
    icon?: string; // Optional icon URL/identifier
    sender_name: string;
    created_at: string; // ISO date string
    // Adding tags for filtering (this might come from a separate endpoint or be derived)
    tags: string[];
};

export default function Notifications() {
    const [selectedFilters, setSelectedFilters] = React.useState<string[]>([]);
    const router = useRouter();

    const filters = ["ICDC", "Advisor", "Officer"];

    // Sample notification data matching the server structure
    const notifications: Notification[] = [
        {
            id: "550e8400-e29b-41d4-a716-446655440001",
            title: "Executive Board",
            detail: "NC DECA Membership Dues Reminder",
            description: "Advisors! Don't forget to submit your NC DECA membership dues. More information in e-mail sent earlier this week. Deadline is approaching fast!",
            icon: "https://example.com/deca-icon.jpg",
            sender_name: "NC DECA Executive Board",
            created_at: "2025-07-13T10:30:00Z",
            tags: ["Advisor"]
        },
        {
            id: "550e8400-e29b-41d4-a716-446655440002",
            title: "North Carolina DECA",
            detail: "Chapter Event Submissions Due Friday",
            description: "Chapter event submissions are due this Friday, at 5:00 PM! Remind your chapter presidents to complete their submissions before the deadline.",
            icon: "https://example.com/nc-deca-icon.jpg",
            sender_name: "NC DECA State Office",
            created_at: "2025-07-15T12:45:00Z",
            tags: ["ICDC", "Officer"]
        }
    ];

    const toggleFilter = (filter: string) => {
        setSelectedFilters(prev => 
            prev.includes(filter) 
                ? prev.filter(f => f !== filter)
                : [...prev, filter]
        );
    };

    const clearAllFilters = () => {
        setSelectedFilters([]);
    };

    const isFilterSelected = (filter: string) => selectedFilters.includes(filter);

    // Filter notifications based on selected filters
    const filteredNotifications = React.useMemo(() => {
        if (selectedFilters.length === 0) {
            return notifications; // Show all if no filters selected
        }
        return notifications.filter(notification => 
            notification.tags.some(tag => selectedFilters.includes(tag))
        );
    }, [selectedFilters]);

    // Helper function to format the created_at timestamp
    const formatTime = (isoString: string) => {
        const date = new Date(isoString);
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
        
        if (diffInHours < 1) return "Just now";
        if (diffInHours < 24) return `${diffInHours}h ago`;
        const diffInDays = Math.floor(diffInHours / 24);
        return `${diffInDays}d ago`;
    };

    // Helper function to truncate description at 100 characters
    const truncateDescription = (description: string, maxLength: number = 100) => {
        if (description.length <= maxLength) return description;
        
        // Find the next space after maxLength to avoid cutting words
        let truncateIndex = maxLength;
        while (truncateIndex < description.length && description[truncateIndex] !== ' ') {
            truncateIndex++;
        }
        
        return description.substring(0, truncateIndex).trim() + "...";
    };

    const getTagColor = (tag: string) => {
        switch (tag) {
            case "ICDC": return "bg-green-500";
            case "Advisor": return "bg-purple-500";
            case "Officer": return "bg-red-500";
            default: return "bg-blue-500";
        }
    };

    const handleNotificationPress = (notification: Notification) => {
        router.push({
            pathname: "/notification-detail",
            params: {
                notification: JSON.stringify(notification)
            }
        });
    };

	return (
		<SafeAreaView className="bg-white h-full">
            <View>
                <Text className="text-3xl mx-auto font-bold p-2">Notifications</Text>
            </View>
			<LinearGradient
                colors={['rgba(0, 114, 206, 0.2)', '#F2F0EF']}
                start={{ x: 0, y: -0.2 }}
                end={{ x: 0, y: 1 }}
                style={{ height: "100%" }}
                className="flex-1 flex">
                <View className="px-4 py-3">
                    <View className="flex-row justify-center gap-x-3 flex-wrap">
                        {filters.map((filter) => (
                            <TouchableOpacity
                                key={filter}
                                onPress={() => toggleFilter(filter)}
                                className={`px-4 py-2 rounded-full border ${
                                    isFilterSelected(filter) 
                                        ? 'border-[#0072ce]' 
                                        : 'border-gray-300'
                                }`}
                                style={{
                                    backgroundColor: isFilterSelected(filter) ? '#0072ce' : 'white',
                                }}
                            >
                                <Text className={`font-medium ${
                                    isFilterSelected(filter) 
                                        ? 'text-white' 
                                        : 'text-gray-700'
                                }`}>
                                    {filter}
                                </Text>
                            </TouchableOpacity>
                        ))}
                        
                        {/* Clear Filters Button - Only show when filters are active */}
                        {selectedFilters.length > 0 && (
                            <TouchableOpacity
                                onPress={clearAllFilters}
                                className="px-4 py-2 rounded-full border border-red-300 bg-red-50"
                            >
                                <Text className="font-medium text-red-600">
                                    Clear All
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
                <View className="flex px-4 gap-y-4">
                    {filteredNotifications.map((notification) => (
                        <TouchableOpacity 
                            key={notification.id} 
                            onPress={() => handleNotificationPress(notification)}
                            className="bg-white rounded-xl p-4 shadow-lg mx-2"
                        >
                            <View className="flex-row items-start gap-x-3">
                                {/* DECA Diamond Image */}
                                <Image 
                                    source={require("../../assets/images/deca-diamond.jpg")} 
                                    width={50}
                                    height={50}
                                    className="w-12 h-12 rounded-lg"
                                />
                                
                                {/* Content */}
                                <View className="flex-1">
                                    <View className="flex-row items-start mb-2">
                                        <Text className="text-lg font-semibold text-black">
                                            {notification.title}
                                        </Text>

                                        {/* Tags */}
                                        <View className="flex-row gap-x-2 ml-2">
                                            {notification.tags.map((tag, index) => (
                                                <View key={index} className={`${getTagColor(tag)} px-3 py-1 rounded-full`}>
                                                    <Text className="text-white text-xs font-semibold">
                                                        {tag}
                                                    </Text>
                                                </View>
                                            ))}
                                        </View>

                                        <Text className="text-xs text-gray-400 ml-auto">
                                            {formatTime(notification.created_at)}
                                        </Text>
                                    </View>
                                    
                                    <Text className="text-sm text-gray-600 mb-1 leading-5">
                                        {truncateDescription(notification.description)}
                                    </Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}

                    {/* Show message when no notifications match filters */}
                    {filteredNotifications.length === 0 && selectedFilters.length > 0 && (
                        <View className="bg-white rounded-xl p-6 shadow-lg mx-2">
                            <Text className="text-center text-gray-500 text-lg">
                                No notifications match the selected filters
                            </Text>
                            <Text className="text-center text-gray-400 text-sm mt-2">
                                Try selecting different filters or clear all filters
                            </Text>
                        </View>
                    )}
                </View>
            </LinearGradient>
	    </SafeAreaView>
    );
}

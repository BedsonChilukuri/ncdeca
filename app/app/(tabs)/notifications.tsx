import { LinearGradient } from "expo-linear-gradient";
import * as React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Notifications() {
    const [selectedFilters, setSelectedFilters] = React.useState<string[]>([]);

    const filters = ["ICDC", "Advisor", "Officer"];

    // Sample notification data with tags
    const notifications = [
        {
            id: 1,
            title: "Executive Board",
            content: "Advisors! Don't forget to submit your NC DECA membership dues. More information in e-mail ...",
            time: "2d ago",
            tags: ["Advisor"]
        },
        {
            id: 2,
            title: "North Carolina DECA",
            content: "Chapter event submissions are due this Friday, at 5:00 PM! Remind your chapter presidents ...",
            time: "6h ago",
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

    const getTagColor = (tag: string) => {
        switch (tag) {
            case "ICDC": return "bg-green-500";
            case "Advisor": return "bg-purple-500";
            case "Officer": return "bg-red-500";
            default: return "bg-blue-500";
        }
    };

	return (
		<SafeAreaView className="flex-1 bg-white">
            <View>
                <Text className="text-4xl mx-auto font-bold p-2">Notifications</Text>
            </View>
			<LinearGradient
                colors={['rgba(0, 114, 206, 0.2)', '#F2F0EF']}
                start={{ x: 0, y: -0.2 }}
                end={{ x: 0, y: 1 }}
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
                        <View key={notification.id} className="bg-white rounded-xl p-4 shadow-lg mx-2">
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
                                            {notification.time}
                                        </Text>
                                    </View>
                                    
                                    <Text className="text-sm text-gray-600 mb-1 leading-5">
                                        {notification.content}
                                    </Text>
                                </View>
                            </View>
                        </View>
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

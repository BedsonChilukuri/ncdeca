import { LinearGradient } from "expo-linear-gradient";
import * as React from "react";
import { ScrollView, Switch, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// TypeScript type for tags
type Tag = {
    id: string;
    name: string;
    description: string;
    color: string;
};

export default function Tags() {
    const [searchQuery, setSearchQuery] = React.useState("");
    const [enabledTags, setEnabledTags] = React.useState<string[]>([]);

    // Sample tag data
    const allTags: Tag[] = [
        {
            id: "1",
            name: "ICDC",
            description: "International Career Development Conference related announcements and updates",
            color: "bg-green-500"
        },
        {
            id: "2",
            name: "Advisor",
            description: "Important information and resources specifically for chapter advisors",
            color: "bg-purple-500"
        },
        {
            id: "3",
            name: "Officer",
            description: "Leadership updates and officer-specific communications",
            color: "bg-red-500"
        },
        {
            id: "4",
            name: "Competition",
            description: "Event schedules, competition rules, and performance updates",
            color: "bg-blue-500"
        },
        {
            id: "5",
            name: "Membership",
            description: "Dues reminders, membership benefits, and enrollment information",
            color: "bg-yellow-500"
        },
        {
            id: "6",
            name: "Events",
            description: "Upcoming meetings, social events, and chapter activities",
            color: "bg-indigo-500"
        },
        {
            id: "7",
            name: "Fundraising",
            description: "Fundraising opportunities and campaign updates for your chapter",
            color: "bg-pink-500"
        },
        {
            id: "8",
            name: "Scholarships",
            description: "Scholarship opportunities, deadlines, and application information",
            color: "bg-teal-500"
        }
    ];

    // Filter tags based on search query
    const filteredTags = React.useMemo(() => {
        if (!searchQuery.trim()) return allTags;
        
        return allTags.filter(tag => 
            tag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tag.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, allTags]);

    // Toggle tag enabled/disabled
    const toggleTag = (tagId: string) => {
        setEnabledTags(prev => 
            prev.includes(tagId)
                ? prev.filter(id => id !== tagId)
                : [...prev, tagId]
        );
    };

    // Check if tag is enabled
    const isTagEnabled = (tagId: string) => enabledTags.includes(tagId);

    return (
        <SafeAreaView className="flex-1 bg-white">
			<View>
				<Text className="text-3xl mx-auto font-bold p-2">Tags</Text>
			</View>
            <LinearGradient
                colors={['rgba(0, 114, 206, 0.2)', '#F2F0EF']}
                start={{ x: 0, y: -0.2 }}
                end={{ x: 0, y: 1 }}
                style={{ height: "100%" }}
            >
                {/* Header */}
                <View className="px-4 py-3">
                    {/* Search Bar */}
                    <View className="bg-white rounded-xl px-4 py-1 shadow-sm">
                        <TextInput
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholder="Search tags..."
                            placeholderTextColor="#9CA3AF"
                            className="text-base text-black"
                        />
                    </View>
                </View>

                {/* Tags List */}
                <ScrollView className="flex-1 px-4">
                    <View className="gap-y-3 pb-6">
                        {filteredTags.length > 0 ? (
                            filteredTags.map((tag) => (
                                <View 
                                    key={tag.id}
                                    className="bg-white rounded-xl p-4 shadow-lg mx-2"
                                >
                                    <View className="flex-row items-center gap-x-3">
                                        {/* Tag Pill */}
                                        <View className={`${tag.color} px-4 py-2 rounded-full`}>
                                            <Text className="text-white text-sm font-semibold">
                                                {tag.name}
                                            </Text>
                                        </View>
                                        
                                        {/* Tag Description */}
                                        <View className="flex-1">
                                            <Text className="text-gray-700 text-sm leading-5">
                                                {tag.description}
                                            </Text>
                                        </View>
                                        
                                        {/* Toggle Switch */}
                                        <Switch
                                            value={isTagEnabled(tag.id)}
                                            onValueChange={() => toggleTag(tag.id)}
                                            trackColor={{ 
                                                false: '#E5E7EB', 
                                                true: '#0072ce' 
                                            }}
                                            thumbColor={isTagEnabled(tag.id) ? '#ffffff' : '#ffffff'}
                                            ios_backgroundColor="#E5E7EB"
                                        />
                                    </View>
                                </View>
                            ))
                        ) : (
                            <View className="bg-white rounded-xl p-6 shadow-lg mx-2 items-center">
                                <Text className="text-gray-500 text-center">
                                    No tags found matching "{searchQuery}"
                                </Text>
                            </View>
                        )}
                    </View>
                </ScrollView>

                {/* Summary Footer */}
                {enabledTags.length > 0 && (
                    <View className="px-4 py-3 bg-white/80 border-t border-gray-200">
                        <Text className="text-center text-gray-600 text-sm">
                            {enabledTags.length} tag{enabledTags.length !== 1 ? 's' : ''} enabled
                        </Text>
                    </View>
                )}
            </LinearGradient>
        </SafeAreaView>
    );
}
import { getTagsWithUserState, updateUserTags, TagWithUserState } from "@/api/user";
import { LinearGradient } from "expo-linear-gradient";
import * as React from "react";
import { useEffect, useState } from "react";
import { ScrollView, Switch, Text, TextInput, View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Tags() {
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [tagsWithState, setTagsWithState] = useState<TagWithUserState[]>([]);

    useEffect(() => {
        let isActive = true;
    
        const loadTagsWithState = async () => {
            try {
                setLoading(true)
                const res = await getTagsWithUserState()
                console.log('Tags with user state:', res)
                if(isActive) setTagsWithState(res)
            } catch(err) {
                console.log('Error loading tags:', err)
            } finally {
                if(isActive) setLoading(false)
            }
        }
    
        loadTagsWithState()
    
        return () => { isActive = false }
      }, []);

    // Filter tags based on search query
    const filteredTags = React.useMemo(() => {
        if (!searchQuery.trim()) return tagsWithState;
        
        return tagsWithState.filter((tag: TagWithUserState) => 
            tag.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, tagsWithState]);

    // Toggle tag enabled/disabled
    const toggleTag = async (tagId: string) => {
        if (updating) return; // Prevent multiple simultaneous updates
        
        setUpdating(true);
        try {
            // Optimistically update the UI
            const updatedTags = tagsWithState.map(tag => 
                tag.id === tagId ? { ...tag, isActive: !tag.isActive } : tag
            );
            setTagsWithState(updatedTags);

            // Get all active tag IDs after the toggle
            const activeTagIds = updatedTags
                .filter(tag => tag.isActive)
                .map(tag => tag.id);

            // Update on the server
            const result = await updateUserTags(activeTagIds);
            
            if (!result) {
                // If server update failed, revert the optimistic update
                console.error('Failed to update tags on server');
                setTagsWithState(tagsWithState); // Revert to previous state
            }
        } catch (error) {
            console.error('Error toggling tag:', error);
            // Revert optimistic update on error
            setTagsWithState(tagsWithState);
        } finally {
            setUpdating(false);
        }
    };

    // Check if tag is enabled
    const isTagEnabled = (tagId: string) => {
        const tag = tagsWithState.find(t => t.id === tagId);
        return tag?.isActive || false;
    };

    // Get count of active tags
    const activeTagsCount = tagsWithState.filter(tag => tag.isActive).length;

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
                        {loading ? (
                            <View className="flex-1 justify-center items-center py-20">
                                <ActivityIndicator size="large" color="#0072ce" />
                                <Text className="text-gray-500 mt-4 text-center">Loading tags...</Text>
                            </View>
                        ) : filteredTags.length > 0 ? (
                            filteredTags.map((tag) => (
                                <View 
                                    key={tag.id}
                                    className="bg-white rounded-xl p-4 shadow-lg mx-2"
                                >
                                    <View className="flex-row justify-between items-center gap-x-3">
                                        {/* Tag Pill */}
                                        <View 
                                            className="px-4 py-2 rounded-full"
                                            style={{ backgroundColor: `#${tag.color}` }}
                                        >
                                            <Text className="text-white text-sm font-semibold">
                                                {tag.name}
                                            </Text>
                                        </View>
                                        
                                        {/* Tag Description */}
                                        {/* <View className="flex-1">
                                            <Text className="text-gray-700 text-sm leading-5">
                                                {tag.description}
                                            </Text>
                                        </View> */}
                                        
                                        {/* Toggle Switch */}
                                        <Switch
                                            value={isTagEnabled(tag.id)}
                                            onValueChange={() => toggleTag(tag.id)}
                                            disabled={updating}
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
                {activeTagsCount > 0 && (
                    <View className="px-4 py-3 bg-white/80 border-t border-gray-200">
                        <Text className="text-center text-gray-600 text-sm">
                            {activeTagsCount} tag{activeTagsCount !== 1 ? 's' : ''} enabled
                        </Text>
                    </View>
                )}
            </LinearGradient>
        </SafeAreaView>
    );
}
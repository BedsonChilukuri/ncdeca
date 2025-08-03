import {
  getTagsWithUserState,
  updateUserTags,
  TagWithUserState,
} from "@/api/user";
import { LinearGradient } from "expo-linear-gradient";
import * as React from "react";
import { useEffect, useState, useMemo } from "react";
import {
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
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
        setLoading(true);
        const res = await getTagsWithUserState();
        if (isActive) setTagsWithState(res);
      } catch (err) {
        console.log("Error loading tags:", err);
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadTagsWithState();
    return () => {
      isActive = false;
    };
  }, []);

  const filteredTags = useMemo(() => {
    if (!searchQuery.trim()) return tagsWithState;
    return tagsWithState.filter((tag) =>
      tag.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, tagsWithState]);

  const toggleTag = async (tagId: string) => {
    if (updating) return;
    setUpdating(true);
    try {
      const updatedTags = tagsWithState.map((tag) =>
        tag.id === tagId ? { ...tag, isActive: !tag.isActive } : tag
      );
      setTagsWithState(updatedTags);

      const activeTagIds = updatedTags
        .filter((tag) => tag.isActive)
        .map((tag) => tag.id);

      const result = await updateUserTags(activeTagIds);
      if (!result) {
        console.error("Failed to update tags");
        setTagsWithState(tagsWithState);
      }
    } catch (error) {
      console.error("Toggle error:", error);
      setTagsWithState(tagsWithState);
    } finally {
      setUpdating(false);
    }
  };

  const isTagEnabled = (tagId: string) =>
    tagsWithState.find((t) => t.id === tagId)?.isActive || false;

  const activeTagsCount = tagsWithState.filter((tag) => tag.isActive).length;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {/* Background Gradient */}
      <LinearGradient
        colors={["#87CEFA", "#0072CE", "#0072CE"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerText}>DECA Tags</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search tags..."
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
          />
        </View>

        {/* Tags List */}
        <View style={styles.tagsWrapper}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#0072ce" />
              <Text style={styles.loadingText}>Loading tags...</Text>
            </View>
          ) : filteredTags.length > 0 ? (
            filteredTags.map((tag) => (
              <View key={tag.id} style={styles.tagCard}>
                <View style={styles.tagRow}>
                  <View
                    style={[styles.tagPill, { backgroundColor: `#${tag.color}` }]}
                  >
                    <Text style={styles.tagPillText}>{tag.name}</Text>
                  </View>
                  <Switch
                    value={isTagEnabled(tag.id)}
                    onValueChange={() => toggleTag(tag.id)}
                    disabled={updating}
                    trackColor={{ false: "#E5E7EB", true: "#0072ce" }}
                    thumbColor="#ffffff"
                    ios_backgroundColor="#E5E7EB"
                  />
                </View>
              </View>
            ))
          ) : (
            <View style={styles.noTagsContainer}>
              <Text style={styles.noTagsText}>
                No tags found matching "{searchQuery}"
              </Text>
            </View>
          )}
        </View>

        {/* Summary 
        {activeTagsCount > 0 && (
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {activeTagsCount} Tag{activeTagsCount !== 1 ? "s" : ""} Enabled
            </Text>
          </View>
        )} */}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  headerText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
    paddingHorizontal: 8,
    marginLeft: -5,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  searchInput: {
    backgroundColor: "white",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 16,
    color: "black",
    shadowColor: "#00000020",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  tagsWrapper: {
    paddingHorizontal: 20,
    gap: 12,
  },
  tagCard: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#00000022",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  tagRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tagPill: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 50,
  },
  tagPillText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
  noTagsContainer: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    marginTop: 20,
  },
  noTagsText: {
    color: "#6B7280",
    textAlign: "center",
    fontSize: 16,
  },
  loadingContainer: {
    paddingVertical: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: "#6B7280",
    fontSize: 16,
  },
  footer: {
    marginTop: 20,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  footerText: {
    textAlign: "center",
    color: "#4B5563",
    fontSize: 14,
  },
});


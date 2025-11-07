import { useRouter } from "expo-router";
import * as React from "react";
import {
  Image,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import {
  getUserNotifications,
  getNotificationTags,
  NotificationWithTags,
} from "@/api/notifications";
import GeneralBackground from "@/components/GeneralBackground";
import NahVal from "@/components/TrapezoidHeader";

type Notification = NotificationWithTags;

export default function Notifications() {
  const [selectedFilters, setSelectedFilters] = React.useState<string[]>([]);
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [filters, setFilters] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const router = useRouter();

  const loadData = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [notificationsData, tagsData] = await Promise.all([
        getUserNotifications(),
        getNotificationTags(),
      ]);

      const notificationsWithTags = notificationsData.map((notification) => ({
        ...notification,
        tags: notification.tags || [],
      }));

      setNotifications(notificationsWithTags);
      setFilters(tagsData);
    } catch (err) {
      console.error("Error loading notifications:", err);
      setError("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const toggleFilter = (filter: string) => {
    setSelectedFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((f) => f !== filter)
        : [...prev, filter],
    );
  };

  const clearAllFilters = () => {
    setSelectedFilters([]);
  };

  const isFilterSelected = (filter: string) => selectedFilters.includes(filter);

  const filteredNotifications = React.useMemo(() => {
    if (selectedFilters.length === 0) {
      return notifications;
    }
    return notifications.filter((notification) =>
      notification.tags.some((tag) => selectedFilters.includes(tag.name)),
    );
  }, [notifications, selectedFilters]);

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

  const truncateDescription = (
    description: string,
    maxLength: number = 100,
  ) => {
    if (description.length <= maxLength) return description;
    let truncateIndex = maxLength;
    while (
      truncateIndex < description.length &&
      description[truncateIndex] !== " "
    ) {
      truncateIndex++;
    }
    return description.substring(0, truncateIndex).trim() + "...";
  };

  const handleNotificationPress = (notification: Notification) => {
    router.push({
      pathname: "/notification-detail",
      params: {
        notification: JSON.stringify(notification),
      },
    });
  };

  // Helper function to map database member types to readable names
  const getMemberTypeDisplayName = (memberType: string): string => {
    const memberTypeMap: { [key: string]: string } = {
      member: "Member",
      president: "Chapter President",
      candidate: "Candidate",
      officer: "Chapter Officer",
      school_advisor: "School Advisor",
      state_advisor: "State Advisor",
    };

    return memberTypeMap[memberType] || memberType;
  };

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

    // Add pink tags for member types if the notification has member types
    if (notification.member_types && notification.member_types.length > 0) {
      notification.member_types.forEach((memberType) => {
        displayTags.push({
          id: `member-type-${memberType}`,
          name: getMemberTypeDisplayName(memberType),
          color: "ec4899", // Pink color for member type tags
          created_at: new Date().toISOString(),
        });
      });
    }

    return displayTags;
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <GeneralBackground />

      {/* Scrollable content */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <NahVal title="Notifications" />

        {/* Filters */}
        <View style={styles.filtersWrapper}>
          <View style={styles.filters}>
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter}
                activeOpacity={0.9}
                onPress={() => toggleFilter(filter)}
                style={[
                  styles.filterButton,
                  isFilterSelected(filter) && styles.filterButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    isFilterSelected(filter) && styles.filterTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}

            {selectedFilters.length > 0 && (
              <TouchableOpacity
                onPress={clearAllFilters}
                style={styles.clearButton}
              >
                <Text style={styles.clearText}>Clear All</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Loading */}
        {loading && (
          <View style={styles.loadingWrapper}>
            <ActivityIndicator size="large" color="#0072ce" />
            <Text style={styles.loadingText}>Loading notifications...</Text>
          </View>
        )}

        {/* Error */}
        {error && !loading && (
          <View style={styles.errorWrapper}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={loadData} style={styles.retryButton}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Notifications */}
        {!loading && !error && (
          <View style={{ gap: 16, paddingBottom: 60 }}>
            {filteredNotifications.map((notification) => (
              <TouchableOpacity
                key={notification.id}
                onPress={() => handleNotificationPress(notification)}
                style={styles.card}
              >
                <View style={{ flexDirection: "row", gap: 12 }}>
                  {/*<Image
                    source={require("../../assets/images/deca-diamond.jpg")}
                    style={{ width: 48, height: 48, borderRadius: 8 }}
                  />*/}

                  <View style={{ flex: 1 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        flexWrap: "wrap",
                        alignItems: "center",
                        marginBottom: 4,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: "bold",
                          color: "#000",
                        }}
                      >
                        {notification.title}
                      </Text>

                      <Text
                        style={{
                          fontSize: 10,
                          color: "#999",
                          marginLeft: "auto",
                        }}
                      >
                        {formatTime(notification.created_at)}
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: "row",
                        flexWrap: "wrap",
                        marginTop: 5,
                        gap: 6,
                        maxWidth: "100%", // Ensures tags don't overflow container
                      }}
                    >
                      {getDisplayTags(notification).map((tag, i) => (
                        <View
                          key={tag.id || i}
                          className={`px-3 py-1 rounded-full`}
                          style={{ backgroundColor: "#" + tag.color }}
                        >
                          <Text className="text-white text-xs font-semibold">
                            {tag.name}
                          </Text>
                        </View>
                      ))}
                    </View>

                    <Text
                      style={{
                        fontSize: 14,
                        color: "#444",
                        marginTop: 10,
                        marginLeft: 3,
                      }}
                    >
                      {truncateDescription(notification.description)}
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "bold",
                        color: "gray",
                        marginTop: 14,
                        marginLeft: 3,
                      }}
                    >
                      From: {notification.sender_name}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}

            {/* No notifications states */}
            {filteredNotifications.length === 0 && (
              <View style={styles.card}>
                <Text
                  style={{ textAlign: "center", fontSize: 16, color: "#666" }}
                >
                  {selectedFilters.length > 0
                    ? "No notifications match the selected filters"
                    : "No notifications available"}
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 12,
    paddingTop: 20,
  },
  headerContainer: {
    marginBottom: 12,
  },
  headerText: {
    fontSize: 32,
    fontWeight: "bold",
    paddingHorizontal: 8,
    color: "black",
    alignSelf: "flex-start",
  },
  filtersWrapper: {
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
  },
  filterButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: "white",
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 999,
  },
  filterButtonActive: {
    backgroundColor: "#0072ce",
    borderColor: "#0072ce",
  },
  filterText: {
    color: "#444",
    fontWeight: "500",
  },
  filterTextActive: {
    color: "white",
  },
  clearButton: {
    backgroundColor: "#fee2e2",
    borderColor: "#fca5a5",
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  clearText: {
    color: "#dc2626",
    fontWeight: "600",
  },
  loadingWrapper: {
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    color: "#666",
    marginTop: 10,
  },
  errorWrapper: {
    backgroundColor: "#fee2e2",
    borderRadius: 12,
    padding: 24,
    marginHorizontal: 16,
    marginTop: 20,
  },
  errorText: {
    color: "#dc2626",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: "#dc2626",
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: "white",
    fontWeight: "600",
    textAlign: "center",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
});

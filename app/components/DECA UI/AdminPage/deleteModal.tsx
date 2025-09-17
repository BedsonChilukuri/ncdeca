import * as React from "react";
import {
  Modal,
  Image,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import {
  getAllNotifications,
  deleteNotification,
  NotificationWithTags,
} from "@/api/notifications";

interface DeleteModalProps {
  isVisible: boolean;
  onClose: () => void;
  onDeleteSuccess?: () => void;
}

export default function DeleteModal({
  isVisible,
  onClose,
  onDeleteSuccess,
}: DeleteModalProps) {
  const [notifications, setNotifications] = React.useState<
    NotificationWithTags[]
  >([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadData = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const notificationsData = await getAllNotifications();
      setNotifications(notificationsData);
    } catch (err) {
      console.error("Error loading notifications:", err);
      setError("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (isVisible) {
      loadData();
    }
  }, [isVisible, loadData]);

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

  const handleDelete = async (notificationId: string) => {
    Alert.alert(
      "Delete Notification",
      "Are you sure you want to delete this notification?",
      [
        {
          text: "Keep",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const success = await deleteNotification(notificationId);
              if (success) {
                setNotifications((current) =>
                  current.filter((n) => n.id !== notificationId),
                );
                if (onDeleteSuccess) {
                  onDeleteSuccess();
                }
              } else {
                Alert.alert("Error", "Failed to delete notification");
              }
            } catch (error) {
              console.log(error);
              Alert.alert(
                "Error",
                "You don't have permission to delete this notification",
              );
            }
          },
        },
      ],
    );
  };

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.headerText}>Delete Notifications</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            {loading && (
              <View style={styles.loadingWrapper}>
                <ActivityIndicator size="large" color="#0072ce" />
                <Text style={styles.loadingText}>Loading notifications...</Text>
              </View>
            )}

            {error && !loading && (
              <View style={styles.errorWrapper}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={loadData} style={styles.retryButton}>
                  <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}

            {!loading && !error && (
              <View style={{ gap: 16, paddingBottom: 60 }}>
                {notifications.map((notification) => (
                  <View key={notification.id} style={styles.cardWrapper}>
                    <View style={[styles.card, { flex: 1 }]}>
                      <View style={{ flexDirection: "row", gap: 12 }}>
                        <Image
                          source={require("../../../assets/images/deca-diamond.jpg")}
                          style={{ width: 48, height: 48, borderRadius: 8 }}
                        />
                        <View style={{ flex: 1 }}>
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              marginBottom: 4,
                            }}
                          >
                            <Text style={styles.notificationTitle}>
                              {notification.title}
                            </Text>
                            <Text style={styles.timeText}>
                              {formatTime(notification.created_at)}
                            </Text>
                          </View>
                          <Text style={styles.descriptionText}>
                            {notification.description}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <TouchableOpacity
                      onPress={() => handleDelete(notification.id)}
                      style={styles.deleteButton}
                    >
                      <Text style={styles.deleteButtonText}>❌</Text>
                    </TouchableOpacity>
                  </View>
                ))}

                {notifications.length === 0 && (
                  <View style={styles.card}>
                    <Text style={styles.emptyText}>
                      No notifications available
                    </Text>
                  </View>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 16,
    width: "90%",
    maxWidth: 500,
    maxHeight: "80%",
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 20,
    color: "#666",
  },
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
  cardWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 4,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  deleteButton: {
    backgroundColor: "#fee2e2",
    padding: 8,
    borderRadius: 8,
    marginLeft: 8,
    justifyContent: "center",
    alignItems: "center",
    height: 40,
  },
  deleteButtonText: {
    fontSize: 16,
    color: "#dc2626",
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
    flex: 1,
  },
  timeText: {
    fontSize: 12,
    color: "#999",
    marginLeft: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: "#444",
  },
  emptyText: {
    textAlign: "center",
    fontSize: 16,
    color: "#666",
  },
});

import * as API from "@/api";
import { ensureValidToken, Tag } from "@/api/user";
import { StorageService } from "@/utils/storage";

export interface Notification {
  id: string;
  title: string;
  detail: string;
  description: string;
  icon?: string;
  sender_name: string;
  created_at: string;
}

export interface NotificationWithTags extends Notification {
  tags: Tag[];
  member_types: string[];
  districts: string[];
}

// Get all notifications for the current user based on their member type
export async function getUserNotifications(): Promise<NotificationWithTags[]> {
  try {
    // Ensure valid authentication token
    const accessToken = await ensureValidToken();
    if (!accessToken) {
      // If not authenticated, return empty array
      return [];
    }

    // Get user ID from storage
    const authData = await StorageService.getAuthData();
    if (!authData?.userId) {
      throw new Error("User ID not found");
    }

    // Fetch notifications from server using the user-specific endpoint
    const response = await fetch(
      API.default.baseUrl + "/users/" + authData.userId + "/notifications",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch notifications");
    }

    const data = await response.json();
    return data.notifications || [];
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return [];
  }
}

export async function getAllNotifications(): Promise<NotificationWithTags[]> {
  try {
    const accessToken = await ensureValidToken();
    if (!accessToken) return [];

    // Use a different endpoint that bypasses tag filtering
    const response = await fetch(`${API.default.baseUrl}/notifications`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch notifications");
    }

    const data = await response.json();
    return Array.isArray(data) ? data : data.notifications || [];
  } catch (error) {
    console.error("Error fetching all notifications:", error);
    return [];
  }
}

// Get all available notification tags for filtering
export async function getNotificationTags(): Promise<string[]> {
  try {
    // Use the existing tags endpoint since notifications use the same tag system
    const response = await fetch(API.default.baseUrl + "/tags", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch notification tags");
    }

    const data = await response.json();
    // Extract tag names from the tags array
    const tagNames = data.tags?.map((tag: any) => tag.name) || [];
    return tagNames;
  } catch (error) {
    console.error("Error fetching notification tags:", error);
    // Return default tags as fallback
    return ["ICDC", "Advisor", "Officer"];
  }
}

// Get a specific notification by ID
export async function getNotificationById(
  id: string,
): Promise<NotificationWithTags | null> {
  try {
    // Ensure valid authentication token
    const accessToken = await ensureValidToken();
    if (!accessToken) {
      throw new Error("User not authenticated");
    }

    const response = await fetch(API.default.baseUrl + "/notifications/" + id, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch notification");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching notification by ID:", error);
    return null;
  }
}

// Create a new notification (admin only)
export async function createNotification(
  title: string,
  detail: string,
  description: string,
  sender_name: string,
  tags: string[], // Array of tag IDs
  member_types: string[] = [], // Array of member types (optional)
  districts: string[] = [], // Array of districts (optional)
  regions: string[] = []
): Promise<NotificationWithTags | null> {
  try {
    // Ensure valid authentication token
    const accessToken = await ensureValidToken();
    if (!accessToken) {
      throw new Error("User not authenticated");
    }

    const response = await fetch(API.default.baseUrl + "/notifications", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: title,
        detail: detail,
        description: description,
        sender_name: sender_name,
        tag_ids: tags,
        member_types: member_types,
        districts: districts,
        regions: regions,
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to create notification");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error creating notification:", error);
    throw error instanceof Error
      ? error.message
      : "Failed to create notification";
  }
}

export async function deleteNotification(
  notificationId: string,
): Promise<boolean> {
  try {
    const accessToken = await ensureValidToken();
    if (!accessToken) {
      throw new Error("User not authenticated");
    }

    // Fix: Add the notificationId to the URL path
    const response = await fetch(
      `${API.default.baseUrl}/notifications/${notificationId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to delete notification");
    }

    return true;
  } catch (error) {
    console.error("Error deleting notification:", error);
    return false;
  }
}

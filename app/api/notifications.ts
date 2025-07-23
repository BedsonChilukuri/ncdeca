import * as API from "@/api"
import { ensureValidToken } from "@/api/user"
import { StorageService } from "@/utils/storage"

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
  tags: string[];
  member_types: string[];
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
    const response = await fetch(API.default.baseUrl + "/users/" + authData.userId + "/notifications", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error("Failed to fetch notifications");
    }

    const data = await response.json();
    return data.notifications || [];

  } catch (error) {
    console.error('Error fetching notifications:', error);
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
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error("Failed to fetch notification tags");
    }

    const data = await response.json();
    // Extract tag names from the tags array
    const tagNames = data.tags?.map((tag: any) => tag.name) || [];
    return tagNames;

  } catch (error) {
    console.error('Error fetching notification tags:', error);
    // Return default tags as fallback
    return ["ICDC", "Advisor", "Officer"];
  }
}

// Get a specific notification by ID
export async function getNotificationById(id: string): Promise<NotificationWithTags | null> {
  try {
    // Ensure valid authentication token
    const accessToken = await ensureValidToken();
    if (!accessToken) {
      throw new Error("User not authenticated");
    }

    const response = await fetch(API.default.baseUrl + "/notifications/" + id, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error("Failed to fetch notification");
    }

    const data = await response.json();
    return data;

  } catch (error) {
    console.error('Error fetching notification by ID:', error);
    return null;
  }
}

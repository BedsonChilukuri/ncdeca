import * as API from "@/api";
import { StorageService } from "@/utils/storage";

// Token refresh functionality
export async function refreshAccessToken(): Promise<boolean> {
  try {
    // Get current auth data
    const authData = await StorageService.getAuthData();
    if (!authData?.refreshToken) {
      throw new Error("No refresh token available");
    }

    // Call refresh endpoint
    const response = await fetch(API.default.baseUrl + "/auth/refresh", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh_token: authData.refreshToken,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to refresh token");
    }

    const tokenData = await response.json();

    // Update stored auth data with new tokens
    const newAuthData = {
      userId: authData.userId,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token || authData.refreshToken, // Use new refresh token if provided, otherwise keep existing
      expiresIn: tokenData.expires_in,
    };

    await StorageService.saveAuthData(newAuthData);
    return true;
  } catch (error) {
    console.log("Error refreshing access token:", error);
    // Clear auth data if refresh fails
    await StorageService.clearAuthData();
    return false;
  }
}

// Helper function to ensure valid authentication before API calls
export async function ensureValidToken(): Promise<string | null> {
  try {
    // Check if token is expired or will expire soon
    const isExpired = await StorageService.isTokenExpired();

    if (isExpired) {
      // Try to refresh the token
      const refreshSuccess = await refreshAccessToken();
      if (!refreshSuccess) {
        return null; // Token refresh failed
      }
    }

    // Get current auth data (either existing valid token or newly refreshed)
    const authData = await StorageService.getAuthData();
    return authData?.accessToken || null;
  } catch (error) {
    console.error("Error ensuring valid token:", error);
    return null;
  }
}

export interface UserAccountCreationData {
  name: string;
  username: string;
  county: string;
  tags: string[]; // tag ids
  password: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface TagWithUserState {
  id: string;
  name: string;
  color: string;
  created_at: string;
  isActive: boolean;
}

export interface User {
  id: string;
  name: string;
  username: string;
  county: string;
  member_type: string;
  tags: Tag[];
  created_at: string;
}

export interface CreateAccountResult {
  user: User;
  authData: {
    userId: string;
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
}

export async function createUserAccount(
  data: UserAccountCreationData,
): Promise<CreateAccountResult> {
  // Step 1: Create the user account
  const user = await fetch(API.default.baseUrl + "/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: data.name,
      username: data.username,
      county: data.county,
      password: data.password,
    }),
  })
    .then((res) => res.json())
    .catch((err) => {
      console.log(err);
      return null;
    });

  if (!user) throw "server error";
  if (user.error) throw user.error;

  // Step 2: Authenticate user to get access token
  const authResponse = await fetch(API.default.baseUrl + "/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user_id: user.id,
      password: data.password,
    }),
  })
    .then((res) => res.json())
    .catch((err) => {
      console.log(err);
      return null;
    });

  if (!authResponse) throw "authentication failed";
  if (authResponse.error) throw authResponse.error;

  // Step 3: Update user with tags using the access token
  const updatedUser = await fetch(API.default.baseUrl + "/users/" + user.id, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authResponse.access_token}`,
    },
    body: JSON.stringify({
      name: data.name,
      username: data.username,
      county: data.county,
      tag_ids: data.tags,
    }),
  })
    .then((res) => res.json())
    .catch((err) => {
      console.log(err);
      return null;
    });

  if (!updatedUser) throw "failed to update user tags";
  if (updatedUser.error) throw updatedUser.error;

  // Return both user data and authentication data
  return {
    user: updatedUser,
    authData: {
      userId: user.id,
      accessToken: authResponse.access_token,
      refreshToken: authResponse.refresh_token,
      expiresIn: authResponse.expires_in,
    },
  };
}

export async function getAllAvailableTags(): Promise<Tag[]> {
  return await fetch(API.default.baseUrl + "/tags")
    .then((resp) => resp.json())
    .then((resp) => resp.tags)
    .catch((err) => {
      console.log(err);
      return [];
    });
}

export async function checkUsernameAvailability(
  username: string,
): Promise<boolean> {
  try {
    const response = await fetch(
      API.default.baseUrl + "/users/check-username",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
        }),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to check username availability");
    }

    const result = await response.json();
    return result.status; // true if available, false if taken
  } catch (error) {
    console.error("Error checking username availability:", error);
    return false; // Default to unavailable on error
  }
}

export async function loginUser(
  username: string,
  password: string,
): Promise<CreateAccountResult> {
  try {
    // Authenticate user with username and password
    const authResponse = await fetch(API.default.baseUrl + "/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: username,
        password: password,
      }),
    });

    if (!authResponse.ok) {
      const errorData = await authResponse.json();
      throw new Error(errorData.error || "Login failed");
    }

    const authData = await authResponse.json();

    if (!authData.user || !authData.access_token) {
      throw new Error("Invalid response from server");
    }

    // Return the same structure as createUserAccount
    return {
      user: authData.user,
      authData: {
        userId: authData.user.id,
        accessToken: authData.access_token,
        refreshToken: authData.refresh_token,
        expiresIn: authData.expires_in,
      },
    };
  } catch (error) {
    console.log("Login error:", error);
    throw error instanceof Error ? error.message : "Login failed";
  }
}

export async function getTagsWithUserState(): Promise<TagWithUserState[]> {
  try {
    // Check if user is authenticated and ensure valid token
    const accessToken = await ensureValidToken();
    if (!accessToken) {
      // If not authenticated, return all tags with isActive: false
      const allTags = await getAllAvailableTags();
      return allTags.map((tag) => ({
        ...tag,
        isActive: false,
      }));
    }

    // Fetch all available tags
    const allTags = await getAllAvailableTags();

    // Get user ID
    const authData = await StorageService.getAuthData();
    if (!authData?.userId) {
      throw new Error("User ID not found");
    }

    // Fetch user's current tags
    const userResponse = await fetch(
      API.default.baseUrl + "/users/" + authData.userId,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!userResponse.ok) {
      throw new Error("Failed to fetch user data");
    }

    const userData = await userResponse.json();
    const userTags = userData.tags || [];

    // Create a Set of user's tag IDs for efficient lookup
    const userTagIds = new Set(userTags.map((tag: Tag) => tag.id));

    // Map all tags with their active state
    const tagsWithState: TagWithUserState[] = allTags.map((tag) => ({
      ...tag,
      isActive: userTagIds.has(tag.id),
    }));

    return tagsWithState;
  } catch (error) {
    console.error("Error fetching tags with user state:", error);
    // Fallback: return all tags with isActive: false
    const allTags = await getAllAvailableTags();
    return allTags.map((tag) => ({
      ...tag,
      isActive: false,
    }));
  }
}

export async function updateUserTags(tagIds: string[]): Promise<User | null> {
  try {
    // Ensure valid authentication token
    const accessToken = await ensureValidToken();
    if (!accessToken) {
      throw new Error("User not authenticated");
    }

    // Get user ID
    const authData = await StorageService.getAuthData();
    if (!authData?.userId) {
      throw new Error("User ID not found");
    }

    // Get current user data to preserve other fields
    const userResponse = await fetch(
      API.default.baseUrl + "/users/" + authData.userId,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!userResponse.ok) {
      throw new Error("Failed to fetch user data");
    }

    const userData = await userResponse.json();

    // Update user with new tag IDs
    const updateResponse = await fetch(
      API.default.baseUrl + "/users/" + authData.userId,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: userData.name,
          username: userData.username,
          county: userData.county,
          tag_ids: tagIds,
        }),
      },
    );

    if (!updateResponse.ok) {
      throw new Error("Failed to update user tags");
    }

    const updatedUser = await updateResponse.json();
    return updatedUser;
  } catch (error) {
    console.error("Error updating user tags:", error);
    return null;
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    // Ensure valid authentication token
    const accessToken = await ensureValidToken();
    if (!accessToken) {
      throw new Error("User not authenticated");
    }

    // Get user ID
    const authData = await StorageService.getAuthData();
    if (!authData?.userId) {
      throw new Error("User ID not found");
    }

    // Fetch current user data
    const userResponse = await fetch(
      API.default.baseUrl + "/users/" + authData.userId,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!userResponse.ok) {
      throw new Error("Failed to fetch user data");
    }

    const userData = await userResponse.json();
    return userData;
  } catch (error) {
    console.error("Error fetching current user:", error);
    return null;
  }
}

export async function updateCurrentUser(
  name: string,
  username: string,
  county: string,
): Promise<User | null> {
  try {
    // Ensure valid authentication token
    const accessToken = await ensureValidToken();
    if (!accessToken) {
      throw new Error("User not authenticated");
    }

    // Get current user data to preserve tags
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      throw new Error("Failed to get current user data");
    }

    // Get user ID
    const authData = await StorageService.getAuthData();
    if (!authData?.userId) {
      throw new Error("User ID not found");
    }

    // Extract tag IDs from current user's tags
    const tagIds = currentUser.tags.map((tag) => tag.id);

    // Update user with new information
    const updateResponse = await fetch(
      API.default.baseUrl + "/users/" + authData.userId,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name,
          username: username,
          county: county,
          tag_ids: tagIds,
        }),
      },
    );

    if (!updateResponse.ok) {
      throw new Error("Failed to update user");
    }

    const updatedUser = await updateResponse.json();

    // Update local storage with new user data
    await StorageService.completeOnboarding({
      name: updatedUser.name,
      county: updatedUser.county,
      memberType: updatedUser.memberType,
      tags: updatedUser.tags,
    });

    return updatedUser;
  } catch (error) {
    console.error("Error updating current user:", error);
    return null;
  }
}

// Delete the current user's account
export async function deleteCurrentUser(): Promise<boolean> {
  try {
    // Ensure valid authentication token
    const accessToken = await ensureValidToken();
    if (!accessToken) {
      throw new Error("Not authenticated");
    }

    // Get user ID
    const authData = await StorageService.getAuthData();
    if (!authData?.userId) {
      throw new Error("User ID not found");
    }

    // Send delete request
    const deleteResponse = await fetch(
      API.default.baseUrl + "/users/" + authData.userId,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!deleteResponse.ok) {
      throw new Error("Failed to delete user account");
    }

    // Clear all local data after successful deletion
    await StorageService.clearAuthData();
    await StorageService.resetOnboarding();

    return true;
  } catch (error) {
    console.error("Error deleting user account:", error);
    return false;
  }
}

// Register device token for push notifications
export async function registerDeviceToken(
  deviceToken: string,
  deviceType: "ios" | "android",
): Promise<boolean> {
  try {
    // Ensure valid authentication token
    const accessToken = await ensureValidToken();
    if (!accessToken) {
      console.log("User not authenticated, skipping device token registration");
      return false;
    }

    // Get user ID
    const authData = await StorageService.getAuthData();
    if (!authData?.userId) {
      throw new Error("User ID not found");
    }

    // Get current user data to preserve other fields
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      throw new Error("Failed to get current user data");
    }

    // Extract tag IDs from current user's tags
    const tagIds = currentUser.tags.map((tag) => tag.id);

    // Update user with device token information
    const updateResponse = await fetch(
      API.default.baseUrl + "/users/" + authData.userId,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: currentUser.name,
          username: currentUser.username,
          county: currentUser.county,
          tag_ids: tagIds,
          device_token: deviceToken,
          device_type: deviceType,
        }),
      },
    );

    if (!updateResponse.ok) {
      throw new Error("Failed to register device token");
    }

    console.log("Device token registered successfully");
    return true;
  } catch (error) {
    console.error("Error registering device token:", error);
    return false;
  }
}

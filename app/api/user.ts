import * as API from "@/api"
import { StorageService } from "@/utils/storage"

export interface UserAccountCreationData {
	name: string; 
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
	county: string;
	memberType: string;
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

export async function createUserAccount(data: UserAccountCreationData): Promise<CreateAccountResult> {
	// Step 1: Create the user account
	const user = await fetch(API.default.baseUrl + "/users", {
		method: "POST",
		headers: {
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			name: data.name,
			county: data.county,
			password: data.password
		})
	})
		.then(res => res.json())
		.catch(err => {
			console.log(err)
			return null
		})

	if(!user) throw "server error"
	if(user.error) throw user.error

	// Step 2: Authenticate user to get access token
	const authResponse = await fetch(API.default.baseUrl + "/auth/login", {
		method: "POST",
		headers: {
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			user_id: user.id,
			password: data.password
		})
	})
		.then(res => res.json())
		.catch(err => {
			console.log(err)
			return null
		})

	if(!authResponse) throw "authentication failed"
	if(authResponse.error) throw authResponse.error

	// Step 3: Update user with tags using the access token
	const updatedUser = await fetch(API.default.baseUrl + "/users/" + user.id, {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
			"Authorization": `Bearer ${authResponse.access_token}`
		},
		body: JSON.stringify({
			name: data.name,
			county: data.county,
			tag_ids: data.tags
		})
	})
		.then(res => res.json())
		.catch(err => {
			console.log(err)
			return null
		})

	if(!updatedUser) throw "failed to update user tags"
	if(updatedUser.error) throw updatedUser.error

	// Return both user data and authentication data
	return {
		user: updatedUser,
		authData: {
			userId: user.id,
			accessToken: authResponse.access_token,
			refreshToken: authResponse.refresh_token,
			expiresIn: authResponse.expires_in
		}
	}
}

export async function getAllAvailableTags(): Promise<Tag[]> {
	return await fetch(API.default.baseUrl + "/tags")
		.then(resp => resp.json())
		.then(resp => resp.tags)
		.catch(err => {
			console.log(err)
			return []
		})
}

export async function getTagsWithUserState(): Promise<TagWithUserState[]> {
	try {
		// Check if user is authenticated
		const authData = await StorageService.getAuthData();
		if (!authData?.accessToken) {
			// If not authenticated, return all tags with isActive: false
			const allTags = await getAllAvailableTags();
			return allTags.map(tag => ({
				...tag,
				isActive: false
			}));
		}

		// Fetch all available tags
		const allTags = await getAllAvailableTags();
		
		// Fetch user's current tags
		const userResponse = await fetch(API.default.baseUrl + "/users/" + authData.userId, {
			method: "GET",
			headers: {
				"Authorization": `Bearer ${authData.accessToken}`,
				"Content-Type": "application/json"
			}
		});

		if (!userResponse.ok) {
			throw new Error("Failed to fetch user data");
		}

		const userData = await userResponse.json();
		const userTags = userData.tags || [];

		// Create a Set of user's tag IDs for efficient lookup
		const userTagIds = new Set(userTags.map((tag: Tag) => tag.id));

		// Map all tags with their active state
		const tagsWithState: TagWithUserState[] = allTags.map(tag => ({
			...tag,
			isActive: userTagIds.has(tag.id)
		}));

		return tagsWithState;

	} catch (error) {
		console.error('Error fetching tags with user state:', error);
		// Fallback: return all tags with isActive: false
		const allTags = await getAllAvailableTags();
		return allTags.map(tag => ({
			...tag,
			isActive: false
		}));
	}
}

export async function updateUserTags(tagIds: string[]): Promise<User | null> {
	try {
		// Get authentication data
		const authData = await StorageService.getAuthData();
		if (!authData?.accessToken) {
			throw new Error("User not authenticated");
		}

		// Get current user data to preserve other fields
		const userResponse = await fetch(API.default.baseUrl + "/users/" + authData.userId, {
			method: "GET",
			headers: {
				"Authorization": `Bearer ${authData.accessToken}`,
				"Content-Type": "application/json"
			}
		});

		if (!userResponse.ok) {
			throw new Error("Failed to fetch user data");
		}

		const userData = await userResponse.json();

		// Update user with new tag IDs
		const updateResponse = await fetch(API.default.baseUrl + "/users/" + authData.userId, {
			method: "PUT",
			headers: {
				"Authorization": `Bearer ${authData.accessToken}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				name: userData.name,
				county: userData.county,
				tag_ids: tagIds
			})
		});

		if (!updateResponse.ok) {
			throw new Error("Failed to update user tags");
		}

		const updatedUser = await updateResponse.json();
		return updatedUser;

	} catch (error) {
		console.error('Error updating user tags:', error);
		return null;
	}
}
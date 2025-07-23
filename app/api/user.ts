import * as API from "@/api"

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

export interface User {
	id: string;
	name: string;
	county: string;
	memberType: string;
	tags: Tag[];
	created_at: string;
}

export async function createUserAccount(data: UserAccountCreationData): Promise<User> {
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

	return updatedUser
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
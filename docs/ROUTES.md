# API Routes Documentation

This document provides detailed information about all available API routes for the NC DECA backend.

## Base URL
```
http://localhost:8080
```

## Users API

### Create User
Creates a new user with basic information.

**Endpoint:** `POST /users`

**Request Body:**
```json
{
  "first_name": "string (required)",
  "last_name": "string (required)", 
  "district": "integer (required)",
  "password": "string (required)"
}
```

**Response:**
- **Status 201 Created** - User created successfully
```json
{
  "id": "uuid",
  "first_name": "string",
  "last_name": "string",
  "district": "integer",
  "created_at": "timestamp"
}
```

- **Status 400 Bad Request** - Invalid request body
```json
{
  "error": "validation error message"
}
```

- **Status 500 Internal Server Error** - Server error
```json
{
  "error": "Failed to create user"
}
```

**Example:**
```javascript
// Create a new user
const createUser = async () => {
  try {
    const response = await fetch('http://localhost:8080/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        first_name: 'John',
        last_name: 'Doe',
        district: 5,
        password: 'MySecurePassword123'
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const user = await response.json();
    console.log('Created user:', user);
    return user;
  } catch (error) {
    console.error('Error creating user:', error);
  }
};

createUser();
```

---

### Get User
Retrieves a user by ID along with their associated tags.

**Endpoint:** `GET /users/:id`

**Path Parameters:**
- `id` (required) - User UUID

**Response:**
- **Status 200 OK** - User found
```json
{
  "id": "uuid",
  "first_name": "string",
  "last_name": "string", 
  "district": "integer",
  "created_at": "timestamp",
  "tags": [
    {
      "id": "uuid",
      "name": "string",
      "color": "string",
      "created_at": "timestamp"
    }
  ]
}
```

- **Status 400 Bad Request** - Invalid user ID format
```json
{
  "error": "Invalid user ID"
}
```

- **Status 401 Unauthorized** - Authentication required or invalid token
```json
{
  "error": "Invalid or expired token"
}
```

- **Status 404 Not Found** - User doesn't exist
```json
{
  "error": "User not found"
}
```

- **Status 500 Internal Server Error** - Server error
```json
{
  "error": "Failed to get user"
}
```

**Example:**
```javascript
// Get a user by ID (requires authentication)
const getUser = async (userId) => {
  try {
    const accessToken = localStorage.getItem('access_token');
    if (!accessToken) {
      throw new Error('No access token available. Please login first.');
    }

    const response = await fetch(`http://localhost:8080/users/${userId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication required or token expired');
      }
      if (response.status === 404) {
        throw new Error('User not found');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const user = await response.json();
    console.log('User with tags:', user);
    return user;
  } catch (error) {
    console.error('Error fetching user:', error);
  }
};

// Usage
getUser('123e4567-e89b-12d3-a456-426614174000');
```

---

### Update User
Updates a user's information and completely replaces their tag associations. This follows PUT semantics - the entire user resource including tags is replaced.

**Endpoint:** `PUT /users/:id`

**Path Parameters:**
- `id` (required) - User UUID

**Request Body:**
```json
{
  "first_name": "string (required)",
  "last_name": "string (required)",
  "district": "integer (required)",
  "tag_ids": ["uuid", "uuid"] // Optional array of tag UUIDs
}
```

**Notes:**
- `tag_ids` is optional. If provided, it completely replaces all existing tag associations.
- If `tag_ids` is not provided or is null, existing tags remain unchanged.
- If `tag_ids` is an empty array `[]`, all tags are removed from the user.

**Response:**
- **Status 200 OK** - User updated successfully
```json
{
  "id": "uuid",
  "first_name": "string",
  "last_name": "string",
  "district": "integer", 
  "created_at": "timestamp",
  "tags": [
    {
      "id": "uuid",
      "name": "string",
      "color": "string",
      "created_at": "timestamp"
    }
  ]
}
```

- **Status 400 Bad Request** - Invalid request body or user ID
```json
{
  "error": "validation error message"
}
```

- **Status 404 Not Found** - User doesn't exist
```json
{
  "error": "User not found"
}
```

- **Status 500 Internal Server Error** - Server error
```json
{
  "error": "Failed to update user" // or tag-related error
}
```

**Example:**
```javascript
// Update a user with new information and tags
const updateUser = async (userId, userData) => {
  try {
    const response = await fetch(`http://localhost:8080/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        first_name: 'John',
        last_name: 'Smith',
        district: 6,
        tag_ids: [
          '456e7890-e89b-12d3-a456-426614174001',
          '789e1234-e89b-12d3-a456-426614174002'
        ]
      })
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('User not found');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const updatedUser = await response.json();
    console.log('Updated user:', updatedUser);
    return updatedUser;
  } catch (error) {
    console.error('Error updating user:', error);
  }
};

// Usage
updateUser('123e4567-e89b-12d3-a456-426614174000');

// Example: Remove all tags from user
const removeAllTags = async (userId) => {
  return updateUser(userId, {
    first_name: 'John',
    last_name: 'Smith', 
    district: 6,
    tag_ids: [] // Empty array removes all tags
  });
};
```

---

### Delete User
Deletes a user by ID. This operation cascades and automatically removes all tag associations for the user.

**Endpoint:** `DELETE /users/:id`

**Path Parameters:**
- `id` (required) - User UUID

**Response:**
- **Status 200 OK** - User deleted successfully
```json
{
  "message": "User deleted successfully"
}
```

- **Status 400 Bad Request** - Invalid user ID format
```json
{
  "error": "Invalid user ID"
}
```

- **Status 404 Not Found** - User doesn't exist
```json
{
  "error": "User not found"
}
```

- **Status 500 Internal Server Error** - Server error
```json
{
  "error": "Failed to delete user"
}
```

**Example:**
```javascript
// Delete a user by ID
const deleteUser = async (userId) => {
  try {
    const response = await fetch(`http://localhost:8080/users/${userId}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('User not found');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('Delete result:', result);
    return result;
  } catch (error) {
    console.error('Error deleting user:', error);
  }
};

// Usage
deleteUser('123e4567-e89b-12d3-a456-426614174000');

// Example with confirmation
const deleteUserWithConfirmation = async (userId) => {
  if (confirm('Are you sure you want to delete this user?')) {
    return deleteUser(userId);
  }
};
```

---

## HTTP Method Design Decisions

### Why PUT instead of PATCH for updates?
- **PUT** is used because we're replacing the entire user resource, including tag associations
- **PUT** is idempotent - calling it multiple times with the same data produces the same result
- **PATCH** would be more appropriate for partial updates (e.g., changing only the first name)
- Since our update operation replaces the complete tag list, PUT semantics are more accurate

### RESTful Design Principles
- **POST** `/users` - Create new resource
- **GET** `/users/:id` - Retrieve existing resource
- **PUT** `/users/:id` - Replace entire resource
- **DELETE** `/users/:id` - Remove resource

---

## Error Handling

All endpoints follow consistent error response patterns:

### Status Codes
- `200` - Success (GET, PUT, DELETE)
- `201` - Created (POST)
- `400` - Bad Request (invalid input)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

### Error Response Format
```json
{
  "error": "Human-readable error message"
}
```

---

## Data Types

### UUID Format
All IDs use UUID v4 format:
```
123e4567-e89b-12d3-a456-426614174000
```

### Timestamp Format
All timestamps are in ISO 8601 format:
```
2025-01-13T10:30:00Z
```

### District
Districts are represented as small integers (int16):
```
1, 2, 3, 4, 5, etc.
```

---

## Authentication & Authorization

The API implements JWT (JSON Web Token) based authentication with the following features:

- **Access Tokens**: Short-lived (15 minutes) for API requests
- **Refresh Tokens**: Long-lived (7 days) for obtaining new access tokens
- **Route Protection**: Protected endpoints require valid JWT tokens
- **Password Security**: Argon2id hashing with salt

### Public Endpoints
- `POST /users` - User registration
- `POST /auth/login` - User authentication
- `POST /auth/refresh` - Token refresh

### Protected Endpoints (Require JWT)
- `GET /users/:id` - Get user details
- `PUT /users/:id` - Update user information  
- `DELETE /users/:id` - Delete user
- `PUT /users/:id/password` - Change password

**Authorization Header Format:**
```
Authorization: Bearer <access_token>
```

For detailed JWT authentication documentation, see [JWT_AUTHENTICATION.md](docs/JWT_AUTHENTICATION.md).

---

## Authentication API

### Authenticate User
Verifies user credentials and returns JWT tokens along with user information.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "user_id": "uuid (required)",
  "password": "string (required)"
}
```

**Response:**
- **Status 200 OK** - Authentication successful
```json
{
  "message": "Authentication successful",
  "user": {
    "id": "uuid",
    "first_name": "string",
    "last_name": "string",
    "district": "integer",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "access_token": "jwt_access_token",
  "refresh_token": "jwt_refresh_token", 
  "expires_in": 900
}
```

- **Status 400 Bad Request** - Invalid request body
```json
{
  "error": "validation error message"
}
```

- **Status 401 Unauthorized** - Invalid credentials
```json
{
  "error": "Invalid credentials"
}
```

- **Status 500 Internal Server Error** - Server error
```json
{
  "error": "Authentication failed"
}
```

**Example:**
```javascript
// Authenticate a user and store tokens
const authenticateUser = async (userId, password) => {
  try {
    const response = await fetch('http://localhost:8080/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: userId,
        password: password
      })
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Invalid credentials');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    // Store tokens for future requests
    localStorage.setItem('access_token', result.access_token);
    localStorage.setItem('refresh_token', result.refresh_token);
    
    console.log('Authentication successful:', result);
    return result;
  } catch (error) {
    console.error('Authentication failed:', error);
  }
};

// Usage
authenticateUser('123e4567-e89b-12d3-a456-426614174000', 'MyPassword123');
```

---

### Refresh Token
Generates new JWT tokens using a valid refresh token.

**Endpoint:** `POST /auth/refresh`

**Request Body:**
```json
{
  "refresh_token": "string (required)"
}
```

**Response:**
- **Status 200 OK** - Token refresh successful
```json
{
  "access_token": "new_jwt_access_token",
  "refresh_token": "new_jwt_refresh_token",
  "expires_in": 900
}
```

- **Status 400 Bad Request** - Invalid request body
```json
{
  "error": "validation error message"
}
```

- **Status 401 Unauthorized** - Invalid or expired refresh token
```json
{
  "error": "Invalid or expired refresh token"
}
```

**Example:**
```javascript
// Refresh access token
const refreshToken = async () => {
  try {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch('http://localhost:8080/auth/refresh', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refresh_token: refreshToken
      })
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        // Refresh token expired, redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        throw new Error('Session expired, please login again');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    // Update stored tokens
    localStorage.setItem('access_token', result.access_token);
    localStorage.setItem('refresh_token', result.refresh_token);
    
    console.log('Token refresh successful');
    return result;
  } catch (error) {
    console.error('Token refresh failed:', error);
  }
};

// Helper function for making authenticated requests
const makeAuthenticatedRequest = async (url, options = {}) => {
  const accessToken = localStorage.getItem('access_token');
  
  const authenticatedOptions = {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  };

  let response = await fetch(url, authenticatedOptions);
  
  // If token expired, try to refresh
  if (response.status === 401) {
    const refreshResult = await refreshToken();
    if (refreshResult) {
      // Retry request with new token
      authenticatedOptions.headers['Authorization'] = `Bearer ${refreshResult.access_token}`;
      response = await fetch(url, authenticatedOptions);
    }
  }
  
  return response;
};

// Usage example
makeAuthenticatedRequest('http://localhost:8080/users/123e4567-e89b-12d3-a456-426614174000');
```

---

### Change Password
Updates a user's password after verifying their current password.

**Endpoint:** `PUT /users/:id/password`

**Path Parameters:**
- `id` (required) - User UUID

**Request Body:**
```json
{
  "current_password": "string (required)",
  "new_password": "string (required)"
}
```

**Notes:**
- Current password must be correct to change password
- New password must meet strength requirements (minimum 8 characters)

**Response:**
- **Status 200 OK** - Password updated successfully
```json
{
  "message": "Password updated successfully"
}
```

- **Status 400 Bad Request** - Invalid request body or weak password
```json
{
  "error": "password must be at least 8 characters long"
}
```

- **Status 401 Unauthorized** - Current password incorrect
```json
{
  "error": "Current password is incorrect"
}
```

- **Status 404 Not Found** - User doesn't exist
```json
{
  "error": "User not found"
}
```

- **Status 500 Internal Server Error** - Server error
```json
{
  "error": "Failed to update password"
}
```

**Example:**
```javascript
// Change user password
const changePassword = async (userId, currentPassword, newPassword) => {
  try {
    const response = await fetch(`http://localhost:8080/users/${userId}/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword
      })
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Current password is incorrect');
      }
      if (response.status === 400) {
        const errorData = await response.json();
        throw new Error(errorData.error);
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('Password changed:', result);
    return result;
  } catch (error) {
    console.error('Error changing password:', error);
  }
};

// Usage
changePassword('123e4567-e89b-12d3-a456-426614174000', 'OldPassword123', 'NewSecurePassword456');
```

---

## Analytics API

The Analytics API tracks user behavior, session data, and application usage patterns. These endpoints are public and do not require authentication, allowing analytics to be collected even when users aren't logged in.

### Create Session
Creates a new analytics session to track user behavior.

**Endpoint:** `POST /analytics/sessions`

**Request Body:**
```json
{
  "device_type": "string (required) - Must be 'ios' or 'android'"
}
```

**Response:**
- **Status 201 Created** - Session created successfully
```json
{
  "id": "uuid",
  "device_type": "string",
  "session_start": "timestamp",
  "session_end": null,
  "duration_seconds": null
}
```

- **Status 400 Bad Request** - Invalid device type
```json
{
  "error": "validation error message"
}
```

**Example:**
```javascript
// Create a new analytics session
const createSession = async (deviceType) => {
  try {
    const response = await fetch('http://localhost:8080/analytics/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        device_type: deviceType
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const session = await response.json();
    console.log('Session created:', session);
    
    // Store session ID for future analytics calls
    localStorage.setItem('analytics_session_id', session.id);
    
    return session;
  } catch (error) {
    console.error('Error creating session:', error);
  }
};

// Usage
createSession('ios');
```

---

### End Session
Ends an analytics session and calculates the total duration.

**Endpoint:** `PUT /analytics/sessions/end`

**Request Body:**
```json
{
  "session_id": "uuid (required)"
}
```

**Response:**
- **Status 200 OK** - Session ended successfully
```json
{
  "message": "Session ended successfully"
}
```

- **Status 404 Not Found** - Session not found
```json
{
  "error": "Session not found"
}
```

**Example:**
```javascript
// End analytics session
const endSession = async (sessionId) => {
  try {
    const response = await fetch('http://localhost:8080/analytics/sessions/end', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('Session ended:', result);
    
    // Clear stored session ID
    localStorage.removeItem('analytics_session_id');
    
    return result;
  } catch (error) {
    console.error('Error ending session:', error);
  }
};

// Usage - typically called when app goes to background
endSession('123e4567-e89b-12d3-a456-426614174000');
```

---

### Record Page View
Records when a user views a specific page or screen.

**Endpoint:** `POST /analytics/page-views`

**Request Body:**
```json
{
  "session_id": "uuid (required)",
  "page_name": "string (required) - e.g., 'home', 'profile', 'notifications'"
}
```

**Response:**
- **Status 201 Created** - Page view recorded
```json
{
  "id": "uuid",
  "page_name": "string",
  "session_id": "uuid", 
  "created_at": "timestamp"
}
```

- **Status 400 Bad Request** - Invalid session ID
```json
{
  "error": "Invalid session ID"
}
```

**Example:**
```javascript
// Record page view
const recordPageView = async (pageName) => {
  try {
    const sessionId = localStorage.getItem('analytics_session_id');
    if (!sessionId) {
      console.warn('No active analytics session');
      return;
    }

    const response = await fetch('http://localhost:8080/analytics/page-views', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId,
        page_name: pageName
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const pageView = await response.json();
    console.log('Page view recorded:', pageView);
    return pageView;
  } catch (error) {
    console.error('Error recording page view:', error);
  }
};

// Usage - call when navigating to a new screen
recordPageView('home');
recordPageView('profile');
recordPageView('notifications');
```

---

### Record Button Interaction
Records when a user interacts with buttons or UI elements.

**Endpoint:** `POST /analytics/button-interactions`

**Request Body:**
```json
{
  "session_id": "uuid (required)",
  "button_name": "string (required) - e.g., 'login_button', 'search_button'",
  "page_name": "string (required) - context of where the button was clicked"
}
```

**Response:**
- **Status 201 Created** - Button interaction recorded
```json
{
  "id": "uuid",
  "button_name": "string",
  "page_name": "string",
  "session_id": "uuid",
  "created_at": "timestamp"
}
```

**Example:**
```javascript
// Record button interaction
const recordButtonInteraction = async (buttonName, pageName) => {
  try {
    const sessionId = localStorage.getItem('analytics_session_id');
    if (!sessionId) {
      console.warn('No active analytics session');
      return;
    }

    const response = await fetch('http://localhost:8080/analytics/button-interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId,
        button_name: buttonName,
        page_name: pageName
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const interaction = await response.json();
    console.log('Button interaction recorded:', interaction);
    return interaction;
  } catch (error) {
    console.error('Error recording button interaction:', error);
  }
};

// Usage - call when user taps buttons
recordButtonInteraction('login_button', 'login_page');
recordButtonInteraction('search_button', 'home');
recordButtonInteraction('notification_filter', 'notifications');
```

---

### Complete Analytics Integration Example

```javascript
class AnalyticsManager {
  constructor() {
    this.sessionId = null;
  }

  async startSession(deviceType) {
    try {
      const session = await createSession(deviceType);
      this.sessionId = session.id;
      return session;
    } catch (error) {
      console.error('Failed to start analytics session:', error);
    }
  }

  async endSession() {
    if (this.sessionId) {
      try {
        await endSession(this.sessionId);
        this.sessionId = null;
      } catch (error) {
        console.error('Failed to end analytics session:', error);
      }
    }
  }

  async trackPageView(pageName) {
    if (this.sessionId) {
      await recordPageView(pageName);
    }
  }

  async trackButtonClick(buttonName, pageName) {
    if (this.sessionId) {
      await recordButtonInteraction(buttonName, pageName);
    }
  }
}

// Usage
const analytics = new AnalyticsManager();

// Start session when app launches
analytics.startSession('ios');

// Track page views
analytics.trackPageView('home');

// Track button clicks
analytics.trackButtonClick('search_button', 'home');

// End session when app closes
analytics.endSession();
```

---

## Notifications API

The Notifications API allows for creating, managing, and retrieving notifications with sophisticated targeting capabilities. Notifications can be targeted to users based on tags and member types. Management operations require specific member type permissions.

### Authorization Levels
- **Public Routes**: Require JWT authentication for viewing notifications
- **Management Routes**: Require `state_advisor` or `officer` member type for creating, updating, and deleting notifications

---

### Create Notification
Creates a new notification with optional tag and member type targeting.

**Endpoint:** `POST /notifications`

**Authorization:** Requires `state_advisor` or `officer` member type

**Request Body:**
```json
{
  "title": "string (required)",
  "detail": "string (required)",
  "description": "string (required)",
  "icon": "string (optional)",
  "sender_name": "string (required)",
  "tag_ids": ["uuid", "uuid"] // Optional array of tag UUIDs
  "member_types": ["string", "string"] // Optional array of member types
}
```

**Notes:**
- `tag_ids`: Targets users who have any of the specified tags
- `member_types`: Targets users with any of the specified member types (e.g., "student", "advisor", "officer", "state_advisor")
- If both tag_ids and member_types are provided, users matching either criteria will receive the notification

**Response:**
- **Status 201 Created** - Notification created successfully
```json
{
  "id": "uuid",
  "title": "string",
  "detail": "string", 
  "description": "string",
  "icon": "string",
  "sender_name": "string",
  "created_at": "timestamp",
  "tags": [
    {
      "id": "uuid",
      "name": "string",
      "created_at": "timestamp"
    }
  ],
  "member_types": ["string", "string"]
}
```

- **Status 400 Bad Request** - Invalid request body or member type
```json
{
  "error": "Invalid member type: invalid_type"
}
```

- **Status 401 Unauthorized** - Authentication required
```json
{
  "error": "Authorization header required"
}
```

- **Status 403 Forbidden** - Insufficient permissions
```json
{
  "error": "Insufficient permissions: required member type not met"
}
```

- **Status 500 Internal Server Error** - Server error
```json
{
  "error": "Failed to create notification"
}
```

**Example:**
```javascript
// Create a notification targeting specific tags and member types
const createNotification = async (notificationData) => {
  try {
    const accessToken = localStorage.getItem('access_token');
    const response = await fetch('http://localhost:8080/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      body: JSON.stringify(notificationData)
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const notification = await response.json();
    console.log('Created notification:', notification);
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

// Usage
createNotification({
  title: "Regional Competition Update",
  detail: "Important information about upcoming competition",
  description: "The regional DECA competition has been rescheduled...",
  sender_name: "State Advisor",
  tag_ids: ["123e4567-e89b-12d3-a456-426614174000"],
  member_types: ["student", "advisor"]
});
```

---

### Get All Notifications
Retrieves all notifications with their tags and member types.

**Endpoint:** `GET /notifications`

**Authorization:** Requires JWT authentication

**Response:**
- **Status 200 OK** - Notifications retrieved successfully
```json
{
  "notifications": [
    {
      "id": "uuid",
      "title": "string",
      "detail": "string",
      "description": "string", 
      "icon": "string",
      "sender_name": "string",
      "created_at": "timestamp",
      "tags": [
        {
          "id": "uuid",
          "name": "string",
          "created_at": "timestamp"
        }
      ],
      "member_types": ["string", "string"]
    }
  ],
  "total_count": 25
}
```

**Example:**
```javascript
// Get all notifications
const getAllNotifications = async () => {
  try {
    const accessToken = localStorage.getItem('access_token');
    const response = await fetch('http://localhost:8080/notifications', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    const result = await response.json();
    console.log('All notifications:', result);
    return result;
  } catch (error) {
    console.error('Error fetching notifications:', error);
  }
};
```

---

### Get Notification by ID
Retrieves a specific notification by ID with tags and member types.

**Endpoint:** `GET /notifications/:id`

**Authorization:** Requires JWT authentication

**Path Parameters:**
- `id` (required) - Notification UUID

**Response:**
- **Status 200 OK** - Notification found
```json
{
  "id": "uuid",
  "title": "string",
  "detail": "string",
  "description": "string",
  "icon": "string", 
  "sender_name": "string",
  "created_at": "timestamp",
  "tags": [
    {
      "id": "uuid",
      "name": "string", 
      "created_at": "timestamp"
    }
  ],
  "member_types": ["string", "string"]
}
```

- **Status 404 Not Found** - Notification doesn't exist
```json
{
  "error": "Notification not found"
}
```

**Example:**
```javascript
// Get notification by ID
const getNotification = async (notificationId) => {
  try {
    const accessToken = localStorage.getItem('access_token');
    const response = await fetch(`http://localhost:8080/notifications/${notificationId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    const notification = await response.json();
    return notification;
  } catch (error) {
    console.error('Error fetching notification:', error);
  }
};
```

---

### Get User Notifications
Retrieves notifications targeted to a specific user based on their tags and member type.

**Endpoint:** `GET /users/:id/notifications`

**Authorization:** Requires JWT authentication

**Path Parameters:**
- `id` (required) - User UUID

**Response:**
- **Status 200 OK** - User notifications retrieved
```json
{
  "user_id": "uuid",
  "notifications": [
    {
      "id": "uuid",
      "title": "string",
      "detail": "string",
      "description": "string",
      "icon": "string",
      "sender_name": "string", 
      "created_at": "timestamp",
      "tags": [
        {
          "id": "uuid",
          "name": "string",
          "created_at": "timestamp"
        }
      ],
      "member_types": ["string", "string"]
    }
  ],
  "total_count": 5
}
```

- **Status 404 Not Found** - User doesn't exist
```json
{
  "error": "User not found"
}
```

**Example:**
```javascript
// Get notifications for a specific user
const getUserNotifications = async (userId) => {
  try {
    const accessToken = localStorage.getItem('access_token');
    const response = await fetch(`http://localhost:8080/users/${userId}/notifications`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    const result = await response.json();
    console.log('User notifications:', result);
    return result;
  } catch (error) {
    console.error('Error fetching user notifications:', error);
  }
};
```

---

### Update Notification Targets
Updates the tags and member types for an existing notification.

**Endpoint:** `PUT /notifications/:id/targets`

**Authorization:** Requires `state_advisor` or `officer` member type

**Path Parameters:**
- `id` (required) - Notification UUID

**Request Body:**
```json
{
  "tag_ids": ["uuid", "uuid"], // Optional array of tag UUIDs to add
  "member_types": ["string", "string"] // Optional array of member types to add
}
```

**Notes:**
- This endpoint adds new tags and member types to the notification
- Existing tags and member types are preserved (no removal)
- Database handles duplicate prevention automatically

**Response:**
- **Status 200 OK** - Targets updated successfully
```json
{
  "id": "uuid",
  "title": "string",
  "detail": "string",
  "description": "string",
  "icon": "string",
  "sender_name": "string",
  "created_at": "timestamp",
  "tags": [
    {
      "id": "uuid", 
      "name": "string",
      "created_at": "timestamp"
    }
  ],
  "member_types": ["string", "string"]
}
```

- **Status 404 Not Found** - Notification doesn't exist
```json
{
  "error": "Notification not found"
}
```

**Example:**
```javascript
// Update notification targets
const updateNotificationTargets = async (notificationId, targets) => {
  try {
    const accessToken = localStorage.getItem('access_token');
    const response = await fetch(`http://localhost:8080/notifications/${notificationId}/targets`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      body: JSON.stringify(targets)
    });
    
    const updatedNotification = await response.json();
    return updatedNotification;
  } catch (error) {
    console.error('Error updating notification targets:', error);
  }
};

// Usage
updateNotificationTargets('123e4567-e89b-12d3-a456-426614174000', {
  tag_ids: ["new-tag-uuid"],
  member_types: ["officer"]
});
```

---

### Delete Notification
Deletes a notification and all its associated tags and member type relationships.

**Endpoint:** `DELETE /notifications/:id`

**Authorization:** Requires `state_advisor` or `officer` member type

**Path Parameters:**
- `id` (required) - Notification UUID

**Response:**
- **Status 200 OK** - Notification deleted successfully
```json
{
  "message": "Notification deleted successfully"
}
```

- **Status 404 Not Found** - Notification doesn't exist
```json
{
  "error": "Notification not found"
}
```

**Example:**
```javascript
// Delete notification
const deleteNotification = async (notificationId) => {
  try {
    const accessToken = localStorage.getItem('access_token');
    const response = await fetch(`http://localhost:8080/notifications/${notificationId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    const result = await response.json();
    console.log('Delete result:', result);
    return result;
  } catch (error) {
    console.error('Error deleting notification:', error);
  }
};

// Usage with confirmation
const deleteNotificationWithConfirmation = async (notificationId) => {
  if (confirm('Are you sure you want to delete this notification?')) {
    return deleteNotification(notificationId);
  }
};
```

---

### Member Type Authorization

The Notifications API implements role-based access control for management operations:

#### Allowed Member Types for Management
- `state_advisor` - Full notification management privileges
- `officer` - Full notification management privileges

#### Viewing Permissions
- All authenticated users can view notifications
- Users only see notifications targeted to their tags or member type

#### Example Authorization Flow
```javascript
class NotificationManager {
  constructor(accessToken, userMemberType) {
    this.accessToken = accessToken;
    this.userMemberType = userMemberType;
  }

  canManageNotifications() {
    return ['state_advisor', 'officer'].includes(this.userMemberType);
  }

  async createNotification(data) {
    if (!this.canManageNotifications()) {
      throw new Error('Insufficient permissions for notification management');
    }
    
    // Create notification...
  }
}

// Usage
const manager = new NotificationManager(accessToken, 'state_advisor');
if (manager.canManageNotifications()) {
  await manager.createNotification(notificationData);
}
```

---

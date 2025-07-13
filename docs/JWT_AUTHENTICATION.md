# JWT Authentication Documentation

## Overview

The NC DECA backend uses JWT (JSON Web Tokens) for API authentication with a dual-token approach:
- **Access Token**: Short-lived (15 minutes) for API requests
- **Refresh Token**: Long-lived (7 days) for obtaining new access tokens

## Environment Setup

1. Copy the environment template:
```bash
cp .env.example .env
```

2. Generate secure JWT secrets:
```bash
# For JWT_ACCESS_SECRET
openssl rand -base64 64

# For JWT_REFRESH_SECRET  
openssl rand -base64 64
```

3. Update your `.env` file with the generated secrets and database configuration.

## Authentication Flow

### 1. User Registration
**Endpoint**: `POST /users`
**Public**: Yes (no authentication required)

```json
{
  "first_name": "John",
  "last_name": "Doe", 
  "district": 5,
  "password": "SecurePassword123!"
}
```

**Response**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "first_name": "John",
  "last_name": "Doe",
  "district": 5,
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

### 2. User Login
**Endpoint**: `POST /auth/login`
**Public**: Yes

```json
{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "password": "SecurePassword123!"
}
```

**Response**:
```json
{
  "message": "Authentication successful",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "first_name": "John",
    "last_name": "Doe",
    "district": 5,
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T10:30:00Z"
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 900
}
```

### 3. Token Refresh
**Endpoint**: `POST /auth/refresh`
**Public**: Yes

```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 900
}
```

## Protected Endpoints

All protected endpoints require the `Authorization` header with the access token:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Protected User Operations
- `GET /users/:id` - Get user details
- `PUT /users/:id` - Update user information
- `DELETE /users/:id` - Delete user
- `PUT /users/:id/password` - Change password

### Example Protected Request

```bash
curl -X GET "http://localhost:8080/users/550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

## Error Responses

### Authentication Errors
```json
{
  "error": "Authorization header missing"
}
```

```json
{
  "error": "Invalid token format"
}
```

```json
{
  "error": "Invalid or expired token"
}
```

### General API Errors
```json
{
  "error": "User not found"
}
```

```json
{
  "error": "Invalid user ID"
}
```

## Security Features

1. **Password Security**: Argon2id hashing with salt
2. **Token Expiration**: Short-lived access tokens (15 minutes)
3. **Token Refresh**: Secure refresh mechanism
4. **Route Protection**: Middleware-based authentication
5. **Input Validation**: Request body validation with Gin binding

## Implementation Details

### JWT Claims Structure
```json
{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "type": "access", // or "refresh"
  "exp": 1705312200,
  "iat": 1705311300
}
```

### Middleware Behavior
- Extracts token from `Authorization: Bearer <token>` header
- Validates token signature and expiration
- Sets user ID in Gin context for route handlers
- Returns 401 Unauthorized for invalid/missing tokens

### Token Management
- Access tokens expire in 15 minutes
- Refresh tokens expire in 7 days  
- New refresh token issued on each refresh
- Separate secrets for access and refresh tokens

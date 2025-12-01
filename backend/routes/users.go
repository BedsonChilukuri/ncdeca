package routes

import (
	"fmt"
	"net/http"
	"net/mail"

	"github.com/bedsonchilukuri/ncdeca/database"
	"github.com/bedsonchilukuri/ncdeca/middleware"
	"github.com/bedsonchilukuri/ncdeca/types"
	"github.com/bedsonchilukuri/ncdeca/utils"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// CreateUserRequest represents the request body for creating a user
type CreateUserRequest struct {
	Name     string `json:"name" binding:"required"`
	Username string `json:"username" binding:"required"`
	County   string `json:"county" binding:"required"`
	Password string `json:"password" binding:"required"`
}

// UpdateUserRequest represents the request body for updating a user
type UpdateUserRequest struct {
	Name        string      `json:"name" binding:"required"`
	Username    string      `json:"username" binding:"required"`
	County      string      `json:"county" binding:"required"`
	TagIDs      []uuid.UUID `json:"tag_ids"`      // Optional array of tag UUIDs
	DeviceToken *string     `json:"device_token"` // Optional device token for push notifications
	DeviceType  *string     `json:"device_type"`  // Optional device type (ios/android)
}

// AuthenticateUserRequest represents the request body for user authentication
type AuthenticateUserRequest struct {
	UserID   uuid.UUID `json:"user_id"`
	Username string    `json:"username"`
	Password string    `json:"password" binding:"required"`
}

// ChangePasswordRequest represents the request body for changing a password
type ChangePasswordRequest struct {
	CurrentPassword string `json:"current_password" binding:"required"`
	NewPassword     string `json:"new_password" binding:"required"`
}

// RefreshTokenRequest represents the request body for refreshing tokens
type RefreshTokenRequest struct {
	RefreshToken string `json:"refresh_token" binding:"required"`
}

// CheckUsernameAvailabilityRequest represents the request body for checking if a username is available
type CheckUsernameAvailabilityRequest struct {
	Username string `json:"username" binding:"required"`
}

// CreateUser creates a new user
// POST /users
func CreateUser(c *gin.Context) {
	var req CreateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validate username is an email
	if _, err := mail.ParseAddress(req.Username); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Username must be a valid email address"})
		return
	}

	// Validate password strength
	if err := utils.ValidatePasswordStrength(req.Password); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user, err := database.CreateUser(req.Name, req.Username, req.County, req.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user. Username may already be taken."})
		return
	}

	c.JSON(http.StatusCreated, user)
}

// GetUser retrieves a user by ID with their tags
// GET /users/:id
func GetUser(c *gin.Context) {
	userIDStr := c.Param("id")
	userID, err := uuid.Parse(userIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	// Verify authenticated user matches requested user
	authenticatedUserID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Authentication required"})
		return
	}

	if authenticatedUserID.(uuid.UUID) != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	user, err := database.GetUserWithTags(userID)
	if err != nil {
		if err.Error() == "user not found" {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user"})
		return
	}

	c.JSON(http.StatusOK, user)
}

// UpdateUser updates a user's information and tags
// PUT /users/:id
// Using PUT because we're replacing the entire user resource including tags
func UpdateUser(c *gin.Context) {
	userIDStr := c.Param("id")
	userID, err := uuid.Parse(userIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	// Verify authenticated user matches requested user
	authenticatedUserID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Authentication required"})
		return
	}

	if authenticatedUserID.(uuid.UUID) != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var req UpdateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Update user basic info
	_, err = database.UpdateUser(userID, req.Username, req.Name, req.County)
	if err != nil {
		if err.Error() == "user not found" {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user"})
		return
	}

	// Handle tags update - replace all tags (PUT semantics)
	if req.TagIDs != nil {
		// Remove all existing tags
		if err := database.RemoveAllUserTags(userID); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user tags"})
			return
		}

		// Add new tags
		for _, tagID := range req.TagIDs {
			if err := database.AddTagToUser(userID, tagID); err != nil {
				fmt.Printf("Failed to add tag %s to user %s: %v\n", tagID, userID, err)
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to add tags to user"})
				return
			}
		}
	}

	// Handle device token update if provided
	if req.DeviceToken != nil && req.DeviceType != nil {
		if err := database.UpdateUserDeviceToken(userID, *req.DeviceToken, *req.DeviceType); err != nil {
			fmt.Printf("Failed to update device token for user %s: %v\n", userID, err)
			// Log error but don't fail the request
		}
	}

	// Return updated user with tags
	updatedUser, err := database.GetUserWithTags(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get updated user"})
		return
	}

	c.JSON(http.StatusOK, updatedUser)
}

// DeleteUser deletes a user by ID
// DELETE /users/:id
func DeleteUser(c *gin.Context) {
	userIDStr := c.Param("id")
	userID, err := uuid.Parse(userIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	// Verify authenticated user matches requested user
	authenticatedUserID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Authentication required"})
		return
	}

	if authenticatedUserID.(uuid.UUID) != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	err = database.DeleteUser(userID)
	if err != nil {
		if err.Error() == "user not found" {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete user"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "User deleted successfully"})
}

// AuthenticateUser verifies user credentials and returns JWT tokens
// POST /auth/login
func AuthenticateUser(c *gin.Context) {
	var req AuthenticateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.UserID == uuid.Nil && req.Username == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "User ID or username is required"})
		return
	}

	var user *types.User
	var err error
	if req.UserID != uuid.Nil {
		user, err = database.AuthenticateUser(req.UserID, req.Password)
		if err != nil {
			if err.Error() == "invalid credentials" || err.Error() == "user not found" {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Authentication failed"})
			return
		}
	} else {
		user, err = database.AuthenticateUserByUsername(req.Username, req.Password)
		if err != nil {
			if err.Error() == "invalid credentials" || err.Error() == "user not found" {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Authentication failed"})
			return
		}
	}

	// Generate JWT token pair
	tokenPair, err := utils.GenerateTokenPair(user.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate tokens"})
		return
	}

	// Return tokens and user info (password_digest is excluded via json:"-" tag)
	c.JSON(http.StatusOK, gin.H{
		"message":       "Authentication successful",
		"user":          user,
		"access_token":  tokenPair.AccessToken,
		"refresh_token": tokenPair.RefreshToken,
		"expires_in":    tokenPair.ExpiresIn,
	})
}

// ChangePassword updates a user's password
// PUT /users/:id/password
func ChangePassword(c *gin.Context) {
	userIDStr := c.Param("id")
	userID, err := uuid.Parse(userIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	// Verify authenticated user matches requested user
	authenticatedUserID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Authentication required"})
		return
	}

	if authenticatedUserID.(uuid.UUID) != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var req ChangePasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validate new password strength
	if err := utils.ValidatePasswordStrength(req.NewPassword); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify current password
	_, err = database.AuthenticateUser(userID, req.CurrentPassword)
	if err != nil {
		if err.Error() == "invalid credentials" || err.Error() == "user not found" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Current password is incorrect"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Password verification failed"})
		return
	}

	// Update password
	err = database.UpdateUserPassword(userID, req.NewPassword)
	if err != nil {
		if err.Error() == "user not found" {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update password"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Password updated successfully"})
}

// RefreshToken generates new tokens using a valid refresh token
// POST /auth/refresh
func RefreshToken(c *gin.Context) {
	var req RefreshTokenRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Generate new token pair using refresh token
	tokenPair, err := utils.RefreshAccessToken(req.RefreshToken)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired refresh token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"access_token":  tokenPair.AccessToken,
		"refresh_token": tokenPair.RefreshToken,
		"expires_in":    tokenPair.ExpiresIn,
	})
}

// CheckUsernameAvailability checks if a username is available
// POST /users/check-username
func CheckUsernameAvailability(ctx *gin.Context) {
	var req CheckUsernameAvailabilityRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	_, err := database.FindUserByUsername(req.Username)
	if err != nil && err.Error() == "user not found" {
		ctx.JSON(http.StatusOK, gin.H{"status": true})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"status": false})
}

// RegisterUserRoutes registers all user-related routes
func RegisterUserRoutes(router *gin.Engine) {
	// Public routes (no authentication required)
	users := router.Group("/users")
	{
		users.POST("", CreateUser)                               // User registration is public
		users.POST("/check-username", CheckUsernameAvailability) // Check username availability
	}

	// Protected routes (require JWT authentication)
	protectedUsers := router.Group("/users")
	protectedUsers.Use(middleware.JWTAuth())
	{
		protectedUsers.GET("/:id", GetUser)
		protectedUsers.PUT("/:id", UpdateUser)
		protectedUsers.DELETE("/:id", DeleteUser)
		protectedUsers.PUT("/:id/password", ChangePassword)
	}

	// Authentication routes (public)
	auth := router.Group("/auth")
	{
		auth.POST("/login", AuthenticateUser)
		auth.POST("/refresh", RefreshToken)
	}
}

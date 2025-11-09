package routes

import (
	"log"
	"net/http"

	"github.com/bedsonchilukuri/ncdeca/database"
	"github.com/bedsonchilukuri/ncdeca/middleware"
	"github.com/bedsonchilukuri/ncdeca/utils"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// CreateNotificationRequest represents the request body for creating a notification
type CreateNotificationRequest struct {
	Title       string      `json:"title" binding:"required"`
	Detail      string      `json:"detail" binding:"required"`
	Description string      `json:"description" binding:"required"`
	Icon        *string     `json:"icon,omitempty"`
	SenderName  string      `json:"sender_name" binding:"required"`
	TagIDs      []uuid.UUID `json:"tag_ids,omitempty"`      // Optional array of tag UUIDs
	MemberTypes []string    `json:"member_types,omitempty"` // Optional array of member types
	Districts   []string    `json:"districts,omitempty"`    // Optional array of districts
}

// UpdateNotificationTargetsRequest represents the request for updating notification targets
type UpdateNotificationTargetsRequest struct {
	TagIDs      []uuid.UUID `json:"tag_ids,omitempty"`      // Optional array of tag UUIDs
	MemberTypes []string    `json:"member_types,omitempty"` // Optional array of member types
	Districts   []string    `json:"districts,omitempty"`    // Optional array of districts
}

// CreateNotification creates a new notification with tags and member types
// POST /notifications
// Restricted to state_advisor and officer member types
func CreateNotification(c *gin.Context) {
	var req CreateNotificationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Create the notification
	notification, err := database.CreateNotification(req.Title, req.Detail, req.Description, req.SenderName, req.Icon)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create notification"})
		return
	}

	// Add tags if provided
	for _, tagID := range req.TagIDs {
		if err := database.AddTagToNotification(notification.ID, tagID); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to add tags to notification"})
			return
		}
	}

	// Add member types if provided
	for _, memberType := range req.MemberTypes {
		if err := database.AddMemberTypeToNotification(notification.ID, memberType); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid member type: " + memberType})
			return
		}
	}

	// Add districts if provided
	for _, district := range req.Districts {
		if err := database.AddDistrictToNotification(notification.ID, district); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to add district to notification"})
			return
		}
	}

	// Return the notification with tags and member types
	fullNotification, err := database.GetNotificationWithTagsAndMemberTypes(notification.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get created notification"})
		return
	}

	// Send push notifications to eligible users in the background
	go func() {
		userIDs, err := database.GetUserIDsForNotification(notification.ID)
		if err != nil {
			log.Printf("Error getting user IDs for notification: %v", err)
			return
		}

		if len(userIDs) == 0 {
			log.Printf("No users to send notification %s to", notification.ID)
			return
		}

		// Send APNs notification to each eligible user
		utils.SendNotification(
			notification.ID,
			notification.Title,
			notification.Description,
			userIDs,
			database.GetDeviceTokensByUserID,
		)
	}()

	c.JSON(http.StatusCreated, fullNotification)
}

// GetNotification retrieves a notification by ID with tags and member types
// GET /notifications/:id
func GetNotification(c *gin.Context) {
	notificationIDStr := c.Param("id")
	notificationID, err := uuid.Parse(notificationIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid notification ID"})
		return
	}

	notification, err := database.GetNotificationWithTagsAndMemberTypes(notificationID)
	if err != nil {
		if err.Error() == "notification not found" {
			c.JSON(http.StatusNotFound, gin.H{"error": "Notification not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get notification"})
		return
	}

	c.JSON(http.StatusOK, notification)
}

// GetAllNotifications retrieves all notifications with tags and member types
// GET /notifications
func GetAllNotifications(c *gin.Context) {
	notifications, err := database.GetAllNotifications()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get notifications"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"notifications": notifications,
		"total_count":   len(notifications),
	})
}

// GetUserNotifications retrieves notifications for a specific user based on their tags and member type
// GET /users/:id/notifications
func GetUserNotifications(c *gin.Context) {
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

	notifications, err := database.GetNotificationsForUser(userID)
	if err != nil {
		if err.Error() == "failed to get user: user not found" {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}

		log.Printf("Error getting user notifications: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user notifications"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"user_id":       userID,
		"notifications": notifications,
		"total_count":   len(notifications),
	})
}

// UpdateNotificationTargets updates the tags and member types for a notification
// PUT /notifications/:id/targets
// Restricted to state_advisor and officer member types
func UpdateNotificationTargets(c *gin.Context) {
	notificationIDStr := c.Param("id")
	notificationID, err := uuid.Parse(notificationIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid notification ID"})
		return
	}

	var req UpdateNotificationTargetsRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify notification exists
	_, err = database.GetNotificationByID(notificationID)
	if err != nil {
		if err.Error() == "notification not found" {
			c.JSON(http.StatusNotFound, gin.H{"error": "Notification not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to verify notification"})
		return
	}

	// Add new tags (database handles duplicates with ON CONFLICT)
	for _, tagID := range req.TagIDs {
		if err := database.AddTagToNotification(notificationID, tagID); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to add tags to notification"})
			return
		}
	}

	// Add new member types
	for _, memberType := range req.MemberTypes {
		if err := database.AddMemberTypeToNotification(notificationID, memberType); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid member type: " + memberType})
			return
		}
	}

	// Add new districts
	for _, district := range req.Districts {
		if err := database.AddDistrictToNotification(notificationID, district); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to add district to notification"})
			return
		}
	}

	// Return updated notification
	updatedNotification, err := database.GetNotificationWithTagsAndMemberTypes(notificationID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get updated notification"})
		return
	}

	c.JSON(http.StatusOK, updatedNotification)
}

// DeleteNotification deletes a notification
// DELETE /notifications/:id
// Restricted to state_advisor and officer member types
func DeleteNotification(c *gin.Context) {
	notificationIDStr := c.Param("id")
	notificationID, err := uuid.Parse(notificationIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid notification ID"})
		return
	}

	err = database.DeleteNotification(notificationID)
	if err != nil {
		if err.Error() == "notification not found" {
			c.JSON(http.StatusNotFound, gin.H{"error": "Notification not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete notification"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Notification deleted successfully"})
}

// RegisterNotificationRoutes registers all notification-related routes
func RegisterNotificationRoutes(router *gin.Engine) {
	// Public notification routes (authenticated users can view notifications)
	notifications := router.Group("/notifications")
	notifications.Use(middleware.JWTAuth())
	{
		notifications.GET("", GetAllNotifications)
		notifications.GET("/:id", GetNotification)
	}

	// Admin notification routes (only state advisors and officers can manage notifications)
	adminNotifications := router.Group("/notifications")
	adminNotifications.Use(middleware.RequireMemberType("state_advisor", "officer"))
	{
		adminNotifications.POST("", CreateNotification)
		adminNotifications.PUT("/:id/targets", UpdateNotificationTargets)
		adminNotifications.DELETE("/:id", DeleteNotification)
	}

	// User-specific notification routes
	protectedUsers := router.Group("/users")
	protectedUsers.Use(middleware.JWTAuth())
	{
		protectedUsers.GET("/:id/notifications", GetUserNotifications)
	}
}

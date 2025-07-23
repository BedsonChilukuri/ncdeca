package routes

import (
	"net/http"

	"github.com/bedsonchilukuri/ncdeca/database"
	"github.com/bedsonchilukuri/ncdeca/middleware"
	"github.com/gin-gonic/gin"
)

// RegisterTagRoutes registers all tag-related routes
func RegisterTagRoutes(router *gin.Engine) {
	tagGroup := router.Group("/tags")
	{
		// Public route - get all tags without user information
		tagGroup.GET("", GetAllTags)

		// Protected route - get all tags with user information (requires authentication)
		tagGroup.GET("/user", middleware.JWTAuth(), GetAllTagsWithUserInfo)
	}
}

// GetAllTags retrieves all tags from the database
func GetAllTags(c *gin.Context) {
	tags, err := database.GetAllTags()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve tags"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"tags":  tags,
		"count": len(tags),
	})
}

// GetAllTagsWithUserInfo retrieves all tags with information about whether the authenticated user has each tag
func GetAllTagsWithUserInfo(c *gin.Context) {
	// Get user ID from context (set by JWT middleware)
	userID, exists := middleware.GetUserIDFromContext(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	tags, err := database.GetAllTagsWithUserInfo(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve tags with user information"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"tags":    tags,
		"count":   len(tags),
		"user_id": userID,
	})
}

package routes

import (
	"os"

	"github.com/gin-gonic/gin"
)

// RegisterStaticRoutes registers all static file routes
func RegisterStaticRoutes(router *gin.Engine) {
	// Apple App Site Association route
	router.GET("/.well-known/apple-app-site-association", getAppleAppSiteAssociation)
}

// getAppleAppSiteAssociation serves the apple-app-site-association.json file
func getAppleAppSiteAssociation(c *gin.Context) {
	c.Header("Content-Type", "application/json")

	// Determine file path based on environment
	var filePath string
	if os.Getenv("GIN_MODE") == "release" {
		filePath = "/root/static/apple-app-site-association.json" // Production from root
	} else {
		filePath = "static/apple-app-site-association.json" // Development/local
	}

	// Check if file exists
	if _, err := os.Stat(filePath); err == nil {
		c.File(filePath)
		return
	}

	// If file not found, return 404
	c.JSON(404, gin.H{"error": "Apple App Site Association file not found"})
}

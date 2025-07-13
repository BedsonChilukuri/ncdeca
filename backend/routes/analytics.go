package routes

import (
	"net/http"

	"github.com/bedsonchilukuri/ncdeca/database"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// CreateSessionRequest represents the request body for creating a session
type CreateSessionRequest struct {
	DeviceType string `json:"device_type" binding:"required,oneof=ios android"`
}

// EndSessionRequest represents the request body for ending a session
type EndSessionRequest struct {
	SessionID uuid.UUID `json:"session_id" binding:"required"`
}

// RecordPageViewRequest represents the request body for recording a page view
type RecordPageViewRequest struct {
	SessionID uuid.UUID `json:"session_id" binding:"required"`
	PageName  string    `json:"page_name" binding:"required"`
}

// RecordButtonInteractionRequest represents the request body for recording a button interaction
type RecordButtonInteractionRequest struct {
	SessionID  uuid.UUID `json:"session_id" binding:"required"`
	ButtonName string    `json:"button_name" binding:"required"`
	PageName   string    `json:"page_name" binding:"required"`
}

// AnalyticsStatsQuery represents query parameters for analytics stats
type AnalyticsStatsQuery struct {
	StartDate string `form:"start_date" binding:"required"`
	EndDate   string `form:"end_date" binding:"required"`
}

// CreateSession creates a new analytics session
// POST /analytics/sessions
func CreateSession(c *gin.Context) {
	var req CreateSessionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	session, err := database.CreateSession(req.DeviceType)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create session"})
		return
	}

	c.JSON(http.StatusCreated, session)
}

// EndSession ends an analytics session
// PUT /analytics/sessions/end
func EndSession(c *gin.Context) {
	var req EndSessionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := database.EndSession(req.SessionID)
	if err != nil {
		if err.Error() == "session not found" {
			c.JSON(http.StatusNotFound, gin.H{"error": "Session not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to end session"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Session ended successfully"})
}

// RecordPageView records a page view event
// POST /analytics/page-views
func RecordPageView(c *gin.Context) {
	var req RecordPageViewRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	pageView, err := database.RecordPageView(req.SessionID, req.PageName)
	if err != nil {
		if err.Error() == "invalid session: session not found" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid session ID"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to record page view"})
		return
	}

	c.JSON(http.StatusCreated, pageView)
}

// RecordButtonInteraction records a button interaction event
// POST /analytics/button-interactions
func RecordButtonInteraction(c *gin.Context) {
	var req RecordButtonInteractionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	interaction, err := database.RecordButtonInteraction(req.SessionID, req.ButtonName, req.PageName)
	if err != nil {
		if err.Error() == "invalid session: session not found" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid session ID"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to record button interaction"})
		return
	}

	c.JSON(http.StatusCreated, interaction)
}

// RegisterAnalyticsRoutes registers all analytics-related routes
func RegisterAnalyticsRoutes(router *gin.Engine) {
	// All analytics routes are public - no authentication required
	// This allows the app to submit analytics even when users aren't logged in
	analytics := router.Group("/analytics")
	{
		// Session management
		analytics.POST("/sessions", CreateSession)
		analytics.PUT("/sessions/end", EndSession)

		// Event recording
		analytics.POST("/page-views", RecordPageView)
		analytics.POST("/button-interactions", RecordButtonInteraction)
	}
}

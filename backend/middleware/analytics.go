package middleware

import (
	"github.com/bedsonchilukuri/ncdeca/database"
	"github.com/gin-gonic/gin"
)

// LogRequestsMiddleware logs all incoming requests asynchronously
func LogRequestsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Log the request in a goroutine to avoid blocking
		go func() {
			// Construct the route with method
			route := c.Request.Method + " " + c.Request.URL.Path

			// Log to database
			if err := database.LogRequest(route); err != nil {
				// Log error but don't fail the request
				c.Error(err)
			}
		}()

		c.Next()
	}
}

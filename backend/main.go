package main

import (
	"log"
	"os"

	"github.com/bedsonchilukuri/ncdeca/database"
	"github.com/bedsonchilukuri/ncdeca/middleware"
	"github.com/bedsonchilukuri/ncdeca/routes"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

const version = "1.0.4"

func main() {
	log.Printf("Starting NC DECA backend on version: %s", version)

	if godotenv.Load(".env") != nil && os.Getenv("GIN_MODE") != "release" {
		log.Fatal("Error loading .env file")
	}

	db := database.MustConnect()
	defer db.Close()

	router := gin.Default()
	router.SetTrustedProxies([]string{"192.168.7.10"})

	// cors configuration
	config := cors.DefaultConfig()
	// we only need to allow another origin if we do a web dashboard on a seperate domain
	// config.AllowOrigins = []string{"https://ncdeca-api.bedson.tech"}
	config.AllowAllOrigins = true
	// config.AllowCredentials = true
	router.Use(cors.New(config))

	// Add analytics logging middleware to log all incoming requests
	router.Use(middleware.LogRequestsMiddleware())

	// Register routes
	routes.RegisterUserRoutes(router)
	routes.RegisterAnalyticsRoutes(router)
	routes.RegisterNotificationRoutes(router)
	routes.RegisterTagRoutes(router)
	routes.RegisterStaticRoutes(router)

	router.Run()
}

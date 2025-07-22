package main

import (
	"context"
	"log"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v4"
	"your_module_path/routes"
)

func main() {
	db, err := pgx.Connect(context.Background(), os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal("Unable to connect to DB:", err)
	}
	defer db.Close(context.Background())

	r := gin.Default()

	routes.RegisterLinkRoutes(r, db)

	r.Run(":8080")
}

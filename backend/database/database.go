package database

import (
	"log"
	"os"

	"github.com/jmoiron/sqlx"
	_ "github.com/lib/pq" // PostgreSQL driver
)

var glob_db *sqlx.DB

// GetConnection returns an active database pool that can be used to make queries. This is global across all threads.
func GetConnection() *sqlx.DB {
	if glob_db != nil {
		return glob_db
	}

	user, _ := os.LookupEnv("DB_USER")
	password, _ := os.LookupEnv("DB_PASSWORD")
	host, _ := os.LookupEnv("DB_HOST")
	port, _ := os.LookupEnv("DB_PORT")
	dbname, _ := os.LookupEnv("DB_NAME")

	db, db_err := sqlx.Connect("postgres", "postgres://"+user+":"+password+"@"+host+":"+port+"/"+dbname+"?sslmode=disable")

	if db_err != nil {
		log.Fatalf("Unable to connect to database: %v", db_err)
	}

	glob_db = db

	deploy := os.Getenv("GIN_MODE") == "release"
	var schema []byte
	var err error
	if deploy {
		schema, err = os.ReadFile("/root/sql/schema.sql")
	} else {
		schema, err = os.ReadFile("./sql/schema.sql")
	}

	if err != nil {
		log.Fatalf("Unable to read schema.sql: %v", err)
	}

	_, err = db.Exec(string(schema))
	if err != nil {
		log.Fatalf("Unable to execute schema.sql: %v", err)
	}

	log.Println("Database schema initialized")

	return glob_db
}

// MustConnect is like GetConnection but panics on failure - useful for initialization
func MustConnect() *sqlx.DB {
	db := GetConnection()
	if err := db.Ping(); err != nil {
		log.Fatalf("Database ping failed: %v", err)
	}
	return db
}

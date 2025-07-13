package types

import (
	"time"

	"github.com/google/uuid"
)

// User represents a user in the system
type User struct {
	ID             uuid.UUID `json:"id" db:"id"`
	FirstName      string    `json:"first_name" db:"first_name"`
	LastName       string    `json:"last_name" db:"last_name"`
	County         string    `json:"county" db:"county"`
	MemberType     string    `json:"member_type" db:"member_type"`
	PasswordDigest string    `json:"-" db:"password_digest"` // Hidden from JSON responses
	CreatedAt      time.Time `json:"created_at" db:"created_at"`
}

// UserTag represents the many-to-many relationship between users and tags
type UserTag struct {
	ID        uuid.UUID `json:"id" db:"id"`
	UserID    uuid.UUID `json:"user_id" db:"user_id"`
	TagID     uuid.UUID `json:"tag_id" db:"tag_id"`
	CreatedAt time.Time `json:"created_at" db:"created_at"`
}

// UserWithTags represents a user with their associated tags
type UserWithTags struct {
	User
	Tags []Tag `json:"tags"`
}

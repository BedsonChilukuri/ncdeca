package types

import (
	"time"

	"github.com/google/uuid"
)

// Tag represents a tag that can be assigned to users and notifications
type Tag struct {
	ID        uuid.UUID `json:"id" db:"id"`
	Name      string    `json:"name" db:"name"`
	Color     string    `json:"color" db:"color"` // Hex color code without #
	CreatedAt time.Time `json:"created_at" db:"created_at"`
}

// TagWithUserInfo represents a tag with information about whether a user has it
type TagWithUserInfo struct {
	ID         uuid.UUID `json:"id" db:"id"`
	Name       string    `json:"name" db:"name"`
	Color      string    `json:"color" db:"color"` // Hex color code without #
	CreatedAt  time.Time `json:"created_at" db:"created_at"`
	UserHasTag bool      `json:"user_has_tag" db:"user_has_tag"`
}

// Notification represents a notification in the system
type Notification struct {
	ID          uuid.UUID `json:"id" db:"id"`
	Title       string    `json:"title" db:"title"`
	Detail      string    `json:"detail" db:"detail"`
	Description string    `json:"description" db:"description"`
	Icon        *string   `json:"icon,omitempty" db:"icon"` // Optional icon URL/identifier
	SenderName  string    `json:"sender_name" db:"sender_name"`
	CreatedAt   time.Time `json:"created_at" db:"created_at"`
}

// NotificationTag represents the many-to-many relationship between notifications and tags
type NotificationTag struct {
	ID             uuid.UUID `json:"id" db:"id"`
	NotificationID uuid.UUID `json:"notification_id" db:"notification_id"`
	TagID          uuid.UUID `json:"tag_id" db:"tag_id"`
	CreatedAt      time.Time `json:"created_at" db:"created_at"`
}

// NotificationMemberType represents the many-to-many relationship between notifications and member types
type NotificationMemberType struct {
	ID             uuid.UUID `json:"id" db:"id"`
	NotificationID uuid.UUID `json:"notification_id" db:"notification_id"`
	MemberType     string    `json:"member_type" db:"member_type"`
	CreatedAt      time.Time `json:"created_at" db:"created_at"`
}

// NotificationDistrict represents the many-to-many relationship between notifications and districts
type NotificationDistrict struct {
	ID             uuid.UUID `json:"id" db:"id"`
	NotificationID uuid.UUID `json:"notification_id" db:"notification_id"`
	District       string    `json:"district" db:"district"`
	CreatedAt      time.Time `json:"created_at" db:"created_at"`
}

// NotificationWithTags represents a notification with its associated tags
type NotificationWithTags struct {
	Notification
	Tags []Tag `json:"tags"`
}

// NotificationWithTagsAndMemberTypes represents a notification with its associated tags and member types
type NotificationWithTagsAndMemberTypes struct {
	Notification
	Tags        []Tag    `json:"tags"`
	MemberTypes []string `json:"member_types"`
	Districts   []string `json:"districts"`
}

// MemberType constants for validation
const (
	MemberTypeMember        = "member"
	MemberTypePresident     = "president"
	MemberTypeCandidate     = "candidate"
	MemberTypeOfficer       = "officer"
	MemberTypeSchoolAdvisor = "school_advisor"
	MemberTypeStateAdvisor  = "state_advisor"
)

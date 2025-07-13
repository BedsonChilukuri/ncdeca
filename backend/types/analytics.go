package types

import (
	"time"

	"github.com/google/uuid"
)

// AnalyticsSession represents a user session for analytics tracking
type AnalyticsSession struct {
	ID              uuid.UUID  `json:"id" db:"id"`
	DeviceType      string     `json:"device_type" db:"device_type"`
	SessionStart    time.Time  `json:"session_start" db:"session_start"`
	SessionEnd      *time.Time `json:"session_end,omitempty" db:"session_end"`
	DurationSeconds *int       `json:"duration_seconds,omitempty" db:"duration_seconds"`
}

// AnalyticsPageView represents a page/screen view event
type AnalyticsPageView struct {
	ID        uuid.UUID `json:"id" db:"id"`
	PageName  string    `json:"page_name" db:"page_name"`
	SessionID uuid.UUID `json:"session_id" db:"session_id"`
	CreatedAt time.Time `json:"created_at" db:"created_at"`
}

// AnalyticsButtonInteraction represents a button click/interaction event
type AnalyticsButtonInteraction struct {
	ID         uuid.UUID `json:"id" db:"id"`
	ButtonName string    `json:"button_name" db:"button_name"`
	PageName   string    `json:"page_name" db:"page_name"`
	SessionID  uuid.UUID `json:"session_id" db:"session_id"`
	CreatedAt  time.Time `json:"created_at" db:"created_at"`
}

// DeviceType constants for validation
const (
	DeviceTypeIOS     = "ios"
	DeviceTypeAndroid = "android"
)

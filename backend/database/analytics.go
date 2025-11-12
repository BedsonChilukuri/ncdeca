package database

import (
	"database/sql"
	"fmt"
	"time"

	"github.com/bedsonchilukuri/ncdeca/types"
	"github.com/google/uuid"
)

// CreateSession creates a new analytics session
func CreateSession(deviceType string) (*types.AnalyticsSession, error) {
	db := GetConnection()

	// Validate device type
	if deviceType != types.DeviceTypeIOS && deviceType != types.DeviceTypeAndroid {
		return nil, fmt.Errorf("invalid device type: must be 'ios' or 'android'")
	}

	session := types.AnalyticsSession{
		ID:           uuid.New(),
		DeviceType:   deviceType,
		SessionStart: time.Now(),
	}

	query := `
		INSERT INTO analytics_sessions (id, device_type, session_start) 
		VALUES ($1, $2, $3)
		RETURNING session_start`

	err := db.Get(&session.SessionStart, query, session.ID, session.DeviceType, session.SessionStart)
	if err != nil {
		return nil, fmt.Errorf("failed to create session: %w", err)
	}

	return &session, nil
}

// EndSession ends an analytics session and calculates duration
func EndSession(sessionID uuid.UUID) error {
	db := GetConnection()

	sessionEnd := time.Now()

	query := `
		UPDATE analytics_sessions 
		SET session_end = $2,
		    duration_seconds = EXTRACT(EPOCH FROM ($2 - session_start))::INTEGER
		WHERE id = $1`

	result, err := db.Exec(query, sessionID, sessionEnd)
	if err != nil {
		return fmt.Errorf("failed to end session: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to check affected rows: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("session not found")
	}

	return nil
}

// GetSession retrieves a session by ID
func GetSession(sessionID uuid.UUID) (*types.AnalyticsSession, error) {
	db := GetConnection()

	var session types.AnalyticsSession
	query := `
		SELECT id, device_type, session_start, session_end, duration_seconds 
		FROM analytics_sessions 
		WHERE id = $1`

	err := db.Get(&session, query, sessionID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("session not found")
		}
		return nil, fmt.Errorf("failed to get session: %w", err)
	}

	return &session, nil
}

// RecordPageView records a page view event
func RecordPageView(sessionID uuid.UUID, pageName string) (*types.AnalyticsPageView, error) {
	db := GetConnection()

	// Verify session exists
	_, err := GetSession(sessionID)
	if err != nil {
		return nil, fmt.Errorf("invalid session: %w", err)
	}

	pageView := types.AnalyticsPageView{
		ID:        uuid.New(),
		PageName:  pageName,
		SessionID: sessionID,
	}

	query := `
		INSERT INTO analytics_page_views (id, page_name, session_id) 
		VALUES ($1, $2, $3)
		RETURNING created_at`

	err = db.Get(&pageView.CreatedAt, query, pageView.ID, pageView.PageName, pageView.SessionID)
	if err != nil {
		return nil, fmt.Errorf("failed to record page view: %w", err)
	}

	return &pageView, nil
}

// RecordButtonInteraction records a button interaction event
func RecordButtonInteraction(sessionID uuid.UUID, buttonName, pageName string) (*types.AnalyticsButtonInteraction, error) {
	db := GetConnection()

	// Verify session exists
	_, err := GetSession(sessionID)
	if err != nil {
		return nil, fmt.Errorf("invalid session: %w", err)
	}

	interaction := types.AnalyticsButtonInteraction{
		ID:         uuid.New(),
		ButtonName: buttonName,
		PageName:   pageName,
		SessionID:  sessionID,
	}

	query := `
		INSERT INTO analytics_button_interactions (id, button_name, page_name, session_id) 
		VALUES ($1, $2, $3, $4)
		RETURNING created_at`

	err = db.Get(&interaction.CreatedAt, query, interaction.ID, interaction.ButtonName, interaction.PageName, interaction.SessionID)
	if err != nil {
		return nil, fmt.Errorf("failed to record button interaction: %w", err)
	}

	return &interaction, nil
}

// LogRequest logs an incoming request to the analytics_requests table
func LogRequest(route string) error {
	db := GetConnection()

	query := `
		INSERT INTO analytics_requests (route) 
		VALUES ($1)`

	_, err := db.Exec(query, route)
	if err != nil {
		return fmt.Errorf("failed to log request: %w", err)
	}

	return nil
}

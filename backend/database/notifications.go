package database

import (
	"database/sql"
	"fmt"

	"github.com/bedsonchilukuri/ncdeca/types"
	"github.com/google/uuid"
)

// County to District mapping for North Carolina DECA
var countyToDistrict = map[string]string{
	"Cherokee": "District 10", "Graham": "District 10", "Clay": "District 10", "Swain": "District 10",
	"Macon": "District 10", "Jackson": "District 10", "Haywood": "District 10", "Transylvania": "District 10",
	"Henderson": "District 10", "Buncombe": "District 10", "Madison": "District 10", "Yancey": "District 10",
	"Mitchell": "District 10", "McDowell": "District 10", "Rutherford": "District 10", "Polk": "District 10",
	"Cleveland": "District 9", "Gaston": "District 9", "Lincoln": "District 9", "Catawba": "District 9",
	"Alexander": "District 9", "Burke": "District 9", "Caldwell": "District 9", "Avery": "District 9",
	"Watauga": "District 9", "Wilkes": "District 9", "Ashe": "District 9", "Alleghany": "District 9",
	"Mecklenburg": "District 8",
	"Union":       "District 7", "Cabarrus": "District 7", "Stanly": "District 7", "Anson": "District 7",
	"Montgomery": "District 7", "Richmond": "District 7",
	"Iredell": "District 6", "Rowan": "District 6", "Davie": "District 6", "Yadkin": "District 6",
	"Surry": "District 6", "Stokes": "District 6", "Forsyth": "District 6", "Davidson": "District 6",
	"Randolph": "District 6", "Guilford": "District 6", "Rockingham": "District 6",
	"Moore": "District 5", "Columbus": "District 5", "Hoke": "District 5", "Scotland": "District 5",
	"Harnett": "District 5", "Cumberland": "District 5", "Robeson": "District 5", "Bladen": "District 5",
	"Caswell": "District 4", "Alamance": "District 4", "Chatham": "District 4", "Lee": "District 4",
	"Person": "District 4", "Orange": "District 4", "Durham": "District 4", "Vance": "District 4",
	"Warren": "District 4", "Franklin": "District 4", "Granville": "District 4",
	"Wake":      "District 3",
	"Brunswick": "District 2", "New Hanover": "District 2", "Pender": "District 2", "Sampson": "District 2",
	"Wayne": "District 2", "Greene": "District 2", "Lenoir": "District 2", "Jones": "District 2",
	"Onslow": "District 2", "Craven": "District 2", "Pamlico": "District 2", "Carteret": "District 2",
	"Duplin":   "District 2",
	"Johnston": "District 1", "Wilson": "District 1", "Nash": "District 1", "Halifax": "District 1",
	"Northampton": "District 1", "Edgecombe": "District 1", "Pitt": "District 1", "Hertford": "District 1",
	"Bertie": "District 1", "Martin": "District 1", "Beaufort": "District 1", "Gates": "District 1",
	"Chowan": "District 1", "Perquimans": "District 1", "Pasquotank": "District 1", "Camden": "District 1",
	"Currituck": "District 1", "Washington": "District 1", "Tyrrell": "District 1", "Hyde": "District 1",
	"Dare": "District 1",
}

// getDistrictFromCounty maps a county name to its corresponding district
func getDistrictFromCounty(county string) string {
	if district, exists := countyToDistrict[county]; exists {
		return district
	}
	// Return empty string if county is not found (will not match any district notifications)
	return ""
}

// CreateNotification creates a new notification
func CreateNotification(title, detail, description, senderName string, icon *string) (*types.Notification, error) {
	db := GetConnection()

	notification := types.Notification{
		ID:          uuid.New(),
		Title:       title,
		Detail:      detail,
		Description: description,
		Icon:        icon,
		SenderName:  senderName,
	}

	query := `
		INSERT INTO notifications (id, title, detail, description, icon, sender_name) 
		VALUES (:id, :title, :detail, :description, :icon, :sender_name)
		RETURNING created_at`

	rows, err := db.NamedQuery(query, notification)
	if err != nil {
		return nil, fmt.Errorf("failed to create notification: %w", err)
	}
	defer rows.Close()

	if rows.Next() {
		err = rows.Scan(&notification.CreatedAt)
		if err != nil {
			return nil, fmt.Errorf("failed to scan created_at: %w", err)
		}
	}

	return &notification, nil
}

// GetNotificationByID retrieves a notification by ID
func GetNotificationByID(notificationID uuid.UUID) (*types.Notification, error) {
	db := GetConnection()

	var notification types.Notification
	query := `SELECT id, title, detail, description, icon, sender_name, created_at FROM notifications WHERE id = $1`

	err := db.Get(&notification, query, notificationID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("notification not found")
		}
		return nil, fmt.Errorf("failed to get notification: %w", err)
	}

	return &notification, nil
}

// AddTagToNotification adds a tag to a notification
func AddTagToNotification(notificationID, tagID uuid.UUID) error {
	db := GetConnection()

	query := `
		INSERT INTO notification_tags (id, notification_id, tag_id) 
		VALUES ($1, $2, $3)
		ON CONFLICT (notification_id, tag_id) DO NOTHING`

	_, err := db.Exec(query, uuid.New(), notificationID, tagID)
	if err != nil {
		return fmt.Errorf("failed to add tag to notification: %w", err)
	}

	return nil
}

// AddMemberTypeToNotification adds a member type to a notification
func AddMemberTypeToNotification(notificationID uuid.UUID, memberType string) error {
	db := GetConnection()

	// Validate member type
	validMemberTypes := map[string]bool{
		types.MemberTypeMember:        true,
		types.MemberTypePresident:     true,
		types.MemberTypeCandidate:     true,
		types.MemberTypeOfficer:       true,
		types.MemberTypeSchoolAdvisor: true,
		types.MemberTypeStateAdvisor:  true,
	}
	if !validMemberTypes[memberType] {
		return fmt.Errorf("invalid member type: must be one of member, president, candidate, officer, school_advisor, state_advisor")
	}

	query := `
		INSERT INTO notification_member_types (id, notification_id, member_type) 
		VALUES ($1, $2, $3)
		ON CONFLICT (notification_id, member_type) DO NOTHING`

	_, err := db.Exec(query, uuid.New(), notificationID, memberType)
	if err != nil {
		return fmt.Errorf("failed to add member type to notification: %w", err)
	}

	return nil
}

// AddDistrictToNotification adds a district to a notification
func AddDistrictToNotification(notificationID uuid.UUID, district string) error {
	db := GetConnection()

	query := `
		INSERT INTO notification_districts (id, notification_id, district) 
		VALUES ($1, $2, $3)
		ON CONFLICT (notification_id, district) DO NOTHING`

	_, err := db.Exec(query, uuid.New(), notificationID, district)
	if err != nil {
		return fmt.Errorf("failed to add district to notification: %w", err)
	}

	return nil
}

// RemoveTagFromNotification removes a tag from a notification
func RemoveTagFromNotification(notificationID, tagID uuid.UUID) error {
	db := GetConnection()

	query := `DELETE FROM notification_tags WHERE notification_id = $1 AND tag_id = $2`
	_, err := db.Exec(query, notificationID, tagID)
	if err != nil {
		return fmt.Errorf("failed to remove tag from notification: %w", err)
	}

	return nil
}

// RemoveMemberTypeFromNotification removes a member type from a notification
func RemoveMemberTypeFromNotification(notificationID uuid.UUID, memberType string) error {
	db := GetConnection()

	query := `DELETE FROM notification_member_types WHERE notification_id = $1 AND member_type = $2`
	_, err := db.Exec(query, notificationID, memberType)
	if err != nil {
		return fmt.Errorf("failed to remove member type from notification: %w", err)
	}

	return nil
}

// GetNotificationWithTagsAndMemberTypes retrieves a notification with its associated tags and member types
func GetNotificationWithTagsAndMemberTypes(notificationID uuid.UUID) (*types.NotificationWithTagsAndMemberTypes, error) {
	db := GetConnection()

	// Get notification
	notification, err := GetNotificationByID(notificationID)
	if err != nil {
		return nil, err
	}

	// Get tags
	var tags []types.Tag
	tagQuery := `
		SELECT t.id, t.name, t.color, t.created_at 
		FROM tags t
		INNER JOIN notification_tags nt ON t.id = nt.tag_id
		WHERE nt.notification_id = $1
		ORDER BY t.name`

	err = db.Select(&tags, tagQuery, notificationID)
	if err != nil {
		return nil, fmt.Errorf("failed to get notification tags: %w", err)
	}

	// Get member types
	var memberTypes []string
	memberTypeQuery := `
		SELECT member_type 
		FROM notification_member_types
		WHERE notification_id = $1
		ORDER BY member_type`

	err = db.Select(&memberTypes, memberTypeQuery, notificationID)
	if err != nil {
		return nil, fmt.Errorf("failed to get notification member types: %w", err)
	}

	// Get districts
	var districts []string
	districtQuery := `
		SELECT district 
		FROM notification_districts
		WHERE notification_id = $1
		ORDER BY district`

	err = db.Select(&districts, districtQuery, notificationID)
	if err != nil {
		return nil, fmt.Errorf("failed to get notification districts: %w", err)
	}

	return &types.NotificationWithTagsAndMemberTypes{
		Notification: *notification,
		Tags:         tags,
		MemberTypes:  memberTypes,
		Districts:    districts,
	}, nil
}

// GetNotificationsForUser retrieves notifications that target a specific user based on their tags and member type
func GetNotificationsForUser(userID uuid.UUID) ([]types.NotificationWithTagsAndMemberTypes, error) {
	db := GetConnection()

	// First get the user to know their member type and tags
	user, err := GetUserWithTags(userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user: %w", err)
	}

	// Get notifications that target this user's member type or any of their tags
	var notificationData []struct {
		ID        uuid.UUID `db:"id"`
		CreatedAt string    `db:"created_at"`
	}

	query := `
		SELECT DISTINCT n.id, n.created_at
		FROM notifications n
		LEFT JOIN notification_member_types nmt ON n.id = nmt.notification_id
		LEFT JOIN notification_tags nt ON n.id = nt.notification_id
		LEFT JOIN notification_districts nd ON n.id = nd.notification_id
		LEFT JOIN user_tags ut ON nt.tag_id = ut.tag_id AND ut.user_id = $1
		WHERE 
			-- Notifications targeting the user's member type
			nmt.member_type = $2
			-- OR notifications targeting tags the user has
			OR ut.user_id IS NOT NULL
			-- OR notifications targeting the user's district
			OR nd.district = $3
			-- OR universal notifications (no specific targeting)
			OR (
				NOT EXISTS (SELECT 1 FROM notification_member_types WHERE notification_id = n.id)
				AND NOT EXISTS (SELECT 1 FROM notification_tags WHERE notification_id = n.id)
				AND NOT EXISTS (SELECT 1 FROM notification_districts WHERE notification_id = n.id)
			)
		ORDER BY n.created_at DESC`

	// Map user's county to district for district-based notifications
	userDistrict := getDistrictFromCounty(user.County)

	err = db.Select(&notificationData, query, userID, user.MemberType, userDistrict)
	if err != nil {
		return nil, fmt.Errorf("failed to get notification IDs for user: %w", err)
	}

	// Get full notification details for each ID
	var notifications []types.NotificationWithTagsAndMemberTypes
	for _, data := range notificationData {
		notification, err := GetNotificationWithTagsAndMemberTypes(data.ID)
		if err != nil {
			return nil, fmt.Errorf("failed to get notification details: %w", err)
		}
		notifications = append(notifications, *notification)
	}

	return notifications, nil
}

// GetAllNotifications retrieves all notifications with their tags and member types
func GetAllNotifications() ([]types.NotificationWithTagsAndMemberTypes, error) {
	db := GetConnection()

	// Get all notification IDs
	var notificationIDs []uuid.UUID
	query := `SELECT id FROM notifications ORDER BY created_at DESC`

	err := db.Select(&notificationIDs, query)
	if err != nil {
		return nil, fmt.Errorf("failed to get notification IDs: %w", err)
	}

	// Get full notification details for each ID
	var notifications []types.NotificationWithTagsAndMemberTypes
	for _, id := range notificationIDs {
		notification, err := GetNotificationWithTagsAndMemberTypes(id)
		if err != nil {
			return nil, fmt.Errorf("failed to get notification details: %w", err)
		}
		notifications = append(notifications, *notification)
	}

	return notifications, nil
}

// DeleteNotification deletes a notification and all its relationships
func DeleteNotification(notificationID uuid.UUID) error {
	db := GetConnection()

	query := `DELETE FROM notifications WHERE id = $1`
	result, err := db.Exec(query, notificationID)
	if err != nil {
		return fmt.Errorf("failed to delete notification: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to check affected rows: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("notification not found")
	}

	return nil
}

// GetAllTags retrieves all tags from the database
func GetAllTags() ([]types.Tag, error) {
	db := GetConnection()

	var tags []types.Tag
	query := `
		SELECT id, name, color, created_at 
		FROM tags 
		ORDER BY name`

	err := db.Select(&tags, query)
	if err != nil {
		return nil, fmt.Errorf("failed to get tags: %w", err)
	}

	return tags, nil
}

// GetAllTagsWithUserInfo retrieves all tags with information about whether the user has each tag
func GetAllTagsWithUserInfo(userID uuid.UUID) ([]types.TagWithUserInfo, error) {
	db := GetConnection()

	var tagsWithUserInfo []types.TagWithUserInfo
	query := `
		SELECT 
			t.id, 
			t.name, 
			t.color, 
			t.created_at,
			CASE WHEN ut.user_id IS NOT NULL THEN true ELSE false END as user_has_tag
		FROM tags t
		LEFT JOIN user_tags ut ON t.id = ut.tag_id AND ut.user_id = $1
		ORDER BY t.name`

	err := db.Select(&tagsWithUserInfo, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get tags with user info: %w", err)
	}

	return tagsWithUserInfo, nil
}

// GetUserIDsForNotification retrieves all user IDs that should receive a specific notification
// based on the notification's tags, member types, and districts
func GetUserIDsForNotification(notificationID uuid.UUID) ([]string, error) {
	db := GetConnection()

	var userIDs []string

	query := `
		SELECT DISTINCT u.id::TEXT
		FROM users u
		WHERE
			-- MEMBER TYPES
			(
				NOT EXISTS (
					SELECT 1 FROM notification_member_types nmt 
					WHERE nmt.notification_id = $1
				)
				OR EXISTS (
					SELECT 1 
					FROM notification_member_types nmt 
					WHERE nmt.notification_id = $1
					AND nmt.member_type = u.member_type
				)
			)

			AND

			-- TAGS
			(
				NOT EXISTS (
					SELECT 1 FROM notification_tags nt
					WHERE nt.notification_id = $1
				)
				OR EXISTS (
					SELECT 1
					FROM notification_tags nt
					JOIN user_tags ut 
					ON nt.tag_id = ut.tag_id
					WHERE nt.notification_id = $1
					AND ut.user_id = u.id
				)
			)

			AND

			-- DISTRICTS
			(
				NOT EXISTS (SELECT 1 FROM notification_districts WHERE notification_id = $1)
				OR EXISTS (
					SELECT 1
					FROM notification_districts nd
					JOIN district_counties dc ON dc.district = nd.district
					WHERE nd.notification_id = $1
					AND dc.county = u.county
				)
			)`

	err := db.Select(&userIDs, query, notificationID)
	if err != nil {
		if err == sql.ErrNoRows {
			return []string{}, nil // Return empty slice if no users found
		}
		return nil, fmt.Errorf("failed to get user IDs for notification: %w", err)
	}

	return userIDs, nil
}

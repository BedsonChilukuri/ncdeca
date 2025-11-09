package database

import (
	"database/sql"
	"fmt"

	"github.com/bedsonchilukuri/ncdeca/types"
	"github.com/bedsonchilukuri/ncdeca/utils"
	"github.com/google/uuid"
)

// CreateUser creates a new user with name, county, and password (member_type defaults to 'member')
func CreateUser(name, username, county, password string) (*types.User, error) {
	db := GetConnection()

	// Hash the password
	passwordHash, err := utils.HashPassword(password)
	if err != nil {
		return nil, fmt.Errorf("failed to hash password: %w", err)
	}

	user := types.User{
		ID:             uuid.New(),
		Name:           name,
		Username:       username,
		County:         county,
		MemberType:     "member", // Hardcoded default
		PasswordDigest: passwordHash,
	}

	query := `
		INSERT INTO users (id, name, username, county, member_type, password_digest) 
		VALUES (:id, :name, :username, :county, :member_type, :password_digest)
		RETURNING created_at`

	rows, err := db.NamedQuery(query, user)
	if err != nil {
		return nil, fmt.Errorf("failed to create user: %w", err)
	}
	defer rows.Close()

	if rows.Next() {
		err = rows.Scan(&user.CreatedAt)
		if err != nil {
			return nil, fmt.Errorf("failed to scan created_at: %w", err)
		}
	}

	return &user, nil
}

// GetUserByID retrieves a user by their ID
func GetUserByID(userID uuid.UUID) (*types.User, error) {
	db := GetConnection()

	var user types.User
	query := `SELECT id, name, username, county, member_type, password_digest, created_at FROM users WHERE id = $1`

	err := db.Get(&user, query, userID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("user not found")
		}
		return nil, fmt.Errorf("failed to get user: %w", err)
	}

	return &user, nil
}

// AuthenticateUser verifies user credentials and returns the user if valid
func AuthenticateUser(userID uuid.UUID, password string) (*types.User, error) {
	user, err := GetUserByID(userID)
	if err != nil {
		return nil, err
	}

	valid, err := utils.VerifyPassword(password, user.PasswordDigest)
	if err != nil {
		return nil, fmt.Errorf("failed to verify password: %w", err)
	}

	if !valid {
		return nil, fmt.Errorf("invalid credentials")
	}

	return user, nil
}

func AuthenticateUserByUsername(username, password string) (*types.User, error) {
	db := GetConnection()

	var user types.User
	query := `SELECT id, name, username, county, member_type, password_digest, created_at FROM users WHERE username = $1`

	err := db.Get(&user, query, username)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("user not found")
		}
		return nil, fmt.Errorf("failed to get user: %w", err)
	}

	valid, err := utils.VerifyPassword(password, user.PasswordDigest)
	if err != nil {
		return nil, fmt.Errorf("failed to verify password: %w", err)
	}

	if !valid {
		return nil, fmt.Errorf("invalid credentials")
	}

	return &user, nil
}

// UpdateUserPassword updates a user's password
func UpdateUserPassword(userID uuid.UUID, newPassword string) error {
	db := GetConnection()

	// Hash the new password
	passwordHash, err := utils.HashPassword(newPassword)
	if err != nil {
		return fmt.Errorf("failed to hash password: %w", err)
	}

	query := `UPDATE users SET password_digest = $2 WHERE id = $1`
	result, err := db.Exec(query, userID, passwordHash)
	if err != nil {
		return fmt.Errorf("failed to update password: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to check affected rows: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("user not found")
	}

	return nil
}

// UpdateUser updates a user's basic information (not password or member_type)
func UpdateUser(userID uuid.UUID, username, name, county string) (*types.User, error) {
	db := GetConnection()

	query := `
		UPDATE users 
		SET name = $2, county = $3, username = $4
		WHERE id = $1
		RETURNING id, name, username, county, member_type, password_digest, created_at`

	var user types.User
	err := db.Get(&user, query, userID, name, county, username)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("user not found")
		}
		return nil, fmt.Errorf("failed to update user: %w", err)
	}

	return &user, nil
}

// UpdateUserDeviceToken updates a user's device token and type for push notifications
func UpdateUserDeviceToken(userID uuid.UUID, deviceToken, deviceType string) error {
	db := GetConnection()

	query := `
		UPDATE users 
		SET device_token = $2, device_type = $3
		WHERE id = $1`

	result, err := db.Exec(query, userID, deviceToken, deviceType)
	if err != nil {
		return fmt.Errorf("failed to update device token: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to check affected rows: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("user not found")
	}

	return nil
}

// DeleteUser deletes a user by ID (cascade will handle user_tags)
func DeleteUser(userID uuid.UUID) error {
	db := GetConnection()

	query := `DELETE FROM users WHERE id = $1`
	result, err := db.Exec(query, userID)
	if err != nil {
		return fmt.Errorf("failed to delete user: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to check affected rows: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("user not found")
	}

	return nil
}

// AddTagToUser adds a tag to a user (for the PUT endpoint)
func AddTagToUser(userID, tagID uuid.UUID) error {
	db := GetConnection()

	query := `
		INSERT INTO user_tags (id, user_id, tag_id) 
		VALUES ($1, $2, $3)
		ON CONFLICT (user_id, tag_id) DO NOTHING`

	_, err := db.Exec(query, uuid.New(), userID, tagID)
	if err != nil {
		return fmt.Errorf("failed to add tag to user: %w", err)
	}

	return nil
}

// RemoveAllUserTags removes all tags from a user (for the PUT endpoint)
func RemoveAllUserTags(userID uuid.UUID) error {
	db := GetConnection()

	query := `DELETE FROM user_tags WHERE user_id = $1`
	_, err := db.Exec(query, userID)
	if err != nil {
		return fmt.Errorf("failed to remove user tags: %w", err)
	}

	return nil
}

// GetUserWithTags retrieves a user with their associated tags
func GetUserWithTags(userID uuid.UUID) (*types.UserWithTags, error) {
	db := GetConnection()

	// Get user
	user, err := GetUserByID(userID)
	if err != nil {
		return nil, err
	}

	// Get tags
	var tags []types.Tag = make([]types.Tag, 0)
	query := `
		SELECT t.id, t.name, t.color, t.created_at 
		FROM tags t
		INNER JOIN user_tags ut ON t.id = ut.tag_id
		WHERE ut.user_id = $1
		ORDER BY t.name`

	err = db.Select(&tags, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user tags: %w", err)
	}

	return &types.UserWithTags{
		User: *user,
		Tags: tags,
	}, nil
}

// GetUserTags retrieves the tags of a user by user ID
func GetUserTags(userID uuid.UUID) ([]types.Tag, error) {
	db := GetConnection()

	var tags []types.Tag = make([]types.Tag, 0)
	query := `
		SELECT t.id, t.name, t.color, t.created_at 
		FROM tags t
		INNER JOIN user_tags ut ON t.id = ut.tag_id
		WHERE ut.user_id = $1
		ORDER BY t.name`

	err := db.Select(&tags, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user tags: %w", err)
	}

	return tags, nil
}

// ReplaceUserTags replaces the tags of a user (for the PATCH endpoint)
func ReplaceUserTags(userID uuid.UUID, tagIDs []uuid.UUID) error {
	db := GetConnection()

	// Begin transaction
	tx, err := db.Beginx()
	if err != nil {
		return fmt.Errorf("failed to begin transaction: %w", err)
	}

	// Remove existing tags
	_, err = tx.Exec(`DELETE FROM user_tags WHERE user_id = $1`, userID)
	if err != nil {
		tx.Rollback()
		return fmt.Errorf("failed to remove existing tags: %w", err)
	}

	// Add new tags
	query := `
		INSERT INTO user_tags (id, user_id, tag_id) 
		VALUES ($1, $2, $3)`

	for _, tagID := range tagIDs {
		_, err = tx.Exec(query, uuid.New(), userID, tagID)
		if err != nil {
			tx.Rollback()
			return fmt.Errorf("failed to add tag to user: %w", err)
		}
	}

	// Commit transaction
	err = tx.Commit()
	if err != nil {
		return fmt.Errorf("failed to commit transaction: %w", err)
	}

	return nil
}

// FindUserByUsername retrieves a user by their username
func FindUserByUsername(username string) (*types.User, error) {
	db := GetConnection()

	var user types.User
	query := `SELECT id, name, username, county, member_type, password_digest, created_at FROM users WHERE username = $1`

	err := db.Get(&user, query, username)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("user not found")
		}
		return nil, fmt.Errorf("failed to get user: %w", err)
	}

	return &user, nil
}

// GetDeviceTokensByUserID retrieves all device tokens for a specific user
func GetDeviceTokensByUserID(userID string) ([]string, error) {
	db := GetConnection()

	var tokens []string
	query := `SELECT device_token FROM users WHERE id = $1 AND device_token IS NOT NULL AND device_token != ''`

	err := db.Select(&tokens, query, userID)
	if err != nil {
		if err == sql.ErrNoRows {
			return []string{}, nil // Return empty slice if no tokens found
		}
		return nil, fmt.Errorf("failed to get device tokens: %w", err)
	}

	return tokens, nil
}

// GetAllAppleDeviceTokens retrieves all device tokens from all users
func GetAllAppleDeviceTokens() ([]string, error) {
	db := GetConnection()

	var tokens []string
	query := `SELECT device_token FROM users WHERE device_token IS NOT NULL AND device_token != ''`

	err := db.Select(&tokens, query)
	if err != nil {
		if err == sql.ErrNoRows {
			return []string{}, nil // Return empty slice if no tokens found
		}
		return nil, fmt.Errorf("failed to get device tokens: %w", err)
	}

	return tokens, nil
}

// SaveDeviceToken saves or updates a device token for a user
func SaveDeviceToken(userID string, token string, deviceType string) error {
	db := GetConnection()

	query := `UPDATE users SET device_token = $2, device_type = $3 WHERE id = $1`
	result, err := db.Exec(query, userID, token, deviceType)
	if err != nil {
		return fmt.Errorf("failed to save device token: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to check affected rows: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("user not found")
	}

	return nil
}

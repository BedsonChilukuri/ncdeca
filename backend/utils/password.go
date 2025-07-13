package utils

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/base64"
	"errors"
	"fmt"
	"strings"

	"golang.org/x/crypto/argon2"
)

// Argon2 parameters
const (
	argon2Time    = 1         // Number of iterations
	argon2Memory  = 64 * 1024 // Memory usage in KiB
	argon2Threads = 4         // Number of threads
	argon2KeyLen  = 32        // Length of the derived key
	saltLength    = 16        // Length of the salt
)

// HashPassword creates an Argon2 hash of the password
func HashPassword(password string) (string, error) {
	// Generate a random salt
	salt := make([]byte, saltLength)
	if _, err := rand.Read(salt); err != nil {
		return "", err
	}

	// Generate the hash
	hash := argon2.IDKey([]byte(password), salt, argon2Time, argon2Memory, argon2Threads, argon2KeyLen)

	// Encode salt and hash to base64
	saltEncoded := base64.StdEncoding.EncodeToString(salt)
	hashEncoded := base64.StdEncoding.EncodeToString(hash)

	// Return in format: $argon2id$v=19$m=65536,t=1,p=4$salt$hash
	return fmt.Sprintf("$argon2id$v=19$m=%d,t=%d,p=%d$%s$%s",
		argon2Memory, argon2Time, argon2Threads, saltEncoded, hashEncoded), nil
}

// VerifyPassword verifies a password against an Argon2 hash
func VerifyPassword(password, hash string) (bool, error) {
	// Parse the hash
	parts := strings.Split(hash, "$")
	if len(parts) != 6 {
		return false, errors.New("invalid hash format")
	}

	if parts[1] != "argon2id" {
		return false, errors.New("unsupported hash algorithm")
	}

	// Parse parameters
	var memory, time, threads uint32
	if _, err := fmt.Sscanf(parts[3], "m=%d,t=%d,p=%d", &memory, &time, &threads); err != nil {
		return false, err
	}

	// Decode salt and stored hash
	salt, err := base64.StdEncoding.DecodeString(parts[4])
	if err != nil {
		return false, err
	}

	storedHash, err := base64.StdEncoding.DecodeString(parts[5])
	if err != nil {
		return false, err
	}

	// Generate hash from provided password
	newHash := argon2.IDKey([]byte(password), salt, time, memory, uint8(threads), uint32(len(storedHash)))

	// Compare hashes using constant-time comparison
	return subtle.ConstantTimeCompare(storedHash, newHash) == 1, nil
}

// ValidatePasswordStrength checks if password meets minimum requirements
func ValidatePasswordStrength(password string) error {
	if len(password) < 8 {
		return errors.New("password must be at least 8 characters long")
	}

	// You can add more password requirements here:
	// - Must contain uppercase letter
	// - Must contain lowercase letter
	// - Must contain number
	// - Must contain special character

	return nil
}

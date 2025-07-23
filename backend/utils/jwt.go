package utils

import (
	"errors"
	"os"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

// JWT token types
const (
	AccessToken  = "access"
	RefreshToken = "refresh"
)

// Token durations
const (
	AccessTokenDuration  = 15 * time.Minute    // Short-lived
	RefreshTokenDuration = 14 * 24 * time.Hour // 14 days
)

// CustomClaims represents the JWT claims structure
type CustomClaims struct {
	UserID    uuid.UUID `json:"user_id"`
	TokenType string    `json:"token_type"`
	jwt.RegisteredClaims
}

// TokenPair represents access and refresh tokens
type TokenPair struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	ExpiresIn    int64  `json:"expires_in"` // Access token expiration in seconds
}

// getSecretKey returns the appropriate secret key based on token type
func getSecretKey(tokenType string) string {
	if tokenType == RefreshToken {
		return os.Getenv("JWT_REFRESH_SECRET")
	}
	return os.Getenv("JWT_ACCESS_SECRET")
}

// GenerateTokenPair creates both access and refresh tokens for a user
func GenerateTokenPair(userID uuid.UUID) (*TokenPair, error) {
	now := time.Now()

	// Generate access token
	accessClaims := CustomClaims{
		UserID:    userID,
		TokenType: AccessToken,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   userID.String(),
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(AccessTokenDuration)),
			Issuer:    "ncdeca-api",
		},
	}

	accessToken := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims)
	accessTokenString, err := accessToken.SignedString([]byte(getSecretKey(AccessToken)))
	if err != nil {
		return nil, err
	}

	// Generate refresh token
	refreshClaims := CustomClaims{
		UserID:    userID,
		TokenType: RefreshToken,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   userID.String(),
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(RefreshTokenDuration)),
			Issuer:    "ncdeca-api",
		},
	}

	refreshToken := jwt.NewWithClaims(jwt.SigningMethodHS256, refreshClaims)
	refreshTokenString, err := refreshToken.SignedString([]byte(getSecretKey(RefreshToken)))
	if err != nil {
		return nil, err
	}

	return &TokenPair{
		AccessToken:  accessTokenString,
		RefreshToken: refreshTokenString,
		ExpiresIn:    int64(AccessTokenDuration.Seconds()),
	}, nil
}

// ValidateToken validates a JWT token and returns the claims
func ValidateToken(tokenString, tokenType string) (*CustomClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &CustomClaims{}, func(token *jwt.Token) (interface{}, error) {
		// Validate signing method
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("invalid signing method")
		}
		return []byte(getSecretKey(tokenType)), nil
	})

	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(*CustomClaims)
	if !ok || !token.Valid {
		return nil, errors.New("invalid token")
	}

	// Verify token type
	if claims.TokenType != tokenType {
		return nil, errors.New("invalid token type")
	}

	return claims, nil
}

// RefreshAccessToken generates a new access token using a valid refresh token
func RefreshAccessToken(refreshTokenString string) (*TokenPair, error) {
	// Validate refresh token
	claims, err := ValidateToken(refreshTokenString, RefreshToken)
	if err != nil {
		return nil, err
	}

	// Generate new token pair
	return GenerateTokenPair(claims.UserID)
}

// ExtractUserIDFromToken extracts user ID from a valid access token
func ExtractUserIDFromToken(tokenString string) (uuid.UUID, error) {
	claims, err := ValidateToken(tokenString, AccessToken)
	if err != nil {
		return uuid.Nil, err
	}

	return claims.UserID, nil
}

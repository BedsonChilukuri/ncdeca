package utils

import (
	"log"
	"os"

	"github.com/google/uuid"
	"github.com/sideshow/apns2"
	"github.com/sideshow/apns2/payload"
	"github.com/sideshow/apns2/token"
)

// SendNotificationRequest contains the notification details and target user IDs
type SendNotificationRequest struct {
	Notification *struct {
		ID          uuid.UUID
		Title       string
		Description string
	}
	TargetUserIDs []string
}

// SendNotification sends a notification to all eligible users based on tags, member types, and districts
// This function accepts user IDs that should receive the notification
// Note: Device token retrieval must be handled by passing in the target user IDs
func SendNotification(notificationID uuid.UUID, title, description string, targetUserIDs []string, getDeviceTokenFunc func(userID string) ([]string, error)) {
	keyID := os.Getenv("APN_KEY_ID")
	teamID := os.Getenv("APN_TEAM_ID")
	p8KeyData := os.Getenv("APN_P8_KEY")

	if keyID == "" || teamID == "" || p8KeyData == "" {
		log.Printf("Error: APN_KEY_ID, APN_TEAM_ID, or APN_P8_KEY environment variables not set")
		return
	}

	// Parse the P8 key data
	authKey, err := token.AuthKeyFromBytes([]byte(p8KeyData))
	if err != nil {
		log.Printf("Token Error parsing key: %v", err)
		return
	}

	log.Printf("APNs Config - KeyID: %s, TeamID: %s", keyID, teamID)

	// Create the token with KeyID and TeamID from environment variables
	t := &token.Token{
		AuthKey: authKey,
		KeyID:   keyID,
		TeamID:  teamID,
	}

	// Create the APNs client using token authentication
	client := apns2.NewTokenClient(t).Production()

	// Create the notification payload
	p := payload.NewPayload().
		AlertTitle(title).
		AlertBody(description).
		Sound("default").
		Badge(1).
		MutableContent().
		ContentAvailable().
		Custom("notificationID", notificationID.String())

	// Create the APNs notification
	apnNotification := &apns2.Notification{
		Payload: p,
		Topic:   "org.ncdeca.ios",
	}

	log.Printf("Notification topic: %s", apnNotification.Topic)

	// Collect all unique device tokens to avoid sending duplicates
	uniqueTokens := make(map[string]bool)
	var allTokens []string

	// Send notification to each targeted user ID
	for _, userID := range targetUserIDs {
		log.Printf("Sending notification to user ID: %s", userID)
		tokens, err := getDeviceTokenFunc(userID)
		if err != nil {
			log.Printf("Error retrieving device tokens for user %s: %v", userID, err)
			continue
		}

		if len(tokens) == 0 {
			log.Printf("No device tokens found for user %s", userID)
			continue
		}

		// Add tokens to the unique set
		for _, tok := range tokens {
			if tok == "" {
				continue // Skip empty tokens
			}
			if !uniqueTokens[tok] {
				uniqueTokens[tok] = true
				allTokens = append(allTokens, tok)
			} else {
				log.Printf("Skipping duplicate token for user %s (already queued)", userID)
			}
		}
	}

	log.Printf("Sending notification to %d unique device tokens", len(allTokens))

	// Send to each unique token once
	for _, tok := range allTokens {
		apnNotification.DeviceToken = tok
		res, err := client.Push(apnNotification)
		if err != nil {
			log.Printf("Error sending notification to token %s: %v", tok, err)
		} else {
			log.Printf("Push response - StatusCode: %d, Reason: %s, ApnsID: %s", res.StatusCode, res.Reason, res.ApnsID)
			if res.StatusCode != 200 {
				log.Printf("Failed to send notification to token %s: %s", tok, res.Reason)
			} else {
				log.Printf("Successfully sent notification to token %s", tok)
			}
		}
	}
}

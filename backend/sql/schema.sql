-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    county TEXT NOT NULL,
    member_type TEXT NOT NULL DEFAULT 'member' CHECK (member_type IN ('member', 'president', 'candidate', 'officer', 'school_advisor', 'state_advisor')),
    password_digest TEXT NOT NULL,
    device_token TEXT,
    device_type TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tags table
CREATE TABLE IF NOT EXISTS tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    color VARCHAR(6) NOT NULL, -- Hex color code w/o # (e.g., #FF5733)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Junction table for user-tag many-to-many relationship
-- This allows users to have multiple tags and tags to be assigned to multiple users
CREATE TABLE IF NOT EXISTS user_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, tag_id) -- Prevent duplicate tag assignments
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    detail TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT, -- URL or identifier to image asset - NULL to use default asset on app
    sender_name TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Junction table for notification-tag many-to-many relationship
-- This allows notifications to have multiple tags and tags to be assigned to multiple notifications
CREATE TABLE IF NOT EXISTS notification_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(notification_id, tag_id) -- Prevent duplicate tag assignments
);

-- Junction table for notification-member_type many-to-many relationship
-- This allows notifications to target specific member types
CREATE TABLE IF NOT EXISTS notification_member_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
    member_type TEXT NOT NULL CHECK (member_type IN ('member', 'president', 'candidate', 'officer', 'school_advisor', 'state_advisor')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(notification_id, member_type) -- Prevent duplicate member type assignments
);

-- Junction table for notification-district many-to-many relationship
-- This allows notifications to target specific districts
CREATE TABLE IF NOT EXISTS notification_districts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
    district TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(notification_id, district) -- Prevent duplicate district assignments
);

-- Analytics: Sessions
-- Tracks session information and duration
CREATE TABLE IF NOT EXISTS analytics_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- This serves as the session identifier
    device_type TEXT NOT NULL CHECK (device_type IN ('ios', 'android')),
    session_start TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    session_end TIMESTAMP,
    duration_seconds INTEGER -- Calculated duration in seconds
);

-- Analytics: Page Views
-- Tracks which pages/screens are viewed and how often
CREATE TABLE IF NOT EXISTS analytics_page_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_name TEXT NOT NULL, -- e.g., 'home', 'profile', 'notifications'
    session_id UUID NOT NULL REFERENCES analytics_sessions(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Analytics: Button Interactions
-- Tracks button clicks and user interactions
CREATE TABLE IF NOT EXISTS analytics_button_interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    button_name TEXT NOT NULL, -- e.g., 'login_button', 'search_button', 'tag_filter'
    page_name TEXT NOT NULL, -- Context of where the button was clicked
    session_id UUID NOT NULL REFERENCES analytics_sessions(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS analytics_requests (
    route TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for analytics performance
CREATE INDEX IF NOT EXISTS idx_analytics_page_views_session_id ON analytics_page_views(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_page_views_page_name ON analytics_page_views(page_name);
CREATE INDEX IF NOT EXISTS idx_analytics_page_views_created_at ON analytics_page_views(created_at);

CREATE INDEX IF NOT EXISTS idx_analytics_sessions_id ON analytics_sessions(id);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_device_type ON analytics_sessions(device_type);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_session_start ON analytics_sessions(session_start);

CREATE INDEX IF NOT EXISTS idx_analytics_button_interactions_session_id ON analytics_button_interactions(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_button_interactions_button_name ON analytics_button_interactions(button_name);
CREATE INDEX IF NOT EXISTS idx_analytics_button_interactions_created_at ON analytics_button_interactions(created_at);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_user_tags_user_id ON user_tags(user_id);
CREATE INDEX IF NOT EXISTS idx_user_tags_tag_id ON user_tags(tag_id);
CREATE INDEX IF NOT EXISTS idx_notification_tags_notification_id ON notification_tags(notification_id);
CREATE INDEX IF NOT EXISTS idx_notification_tags_tag_id ON notification_tags(tag_id);
CREATE INDEX IF NOT EXISTS idx_notification_member_types_notification_id ON notification_member_types(notification_id);
CREATE INDEX IF NOT EXISTS idx_notification_member_types_member_type ON notification_member_types(member_type);
CREATE INDEX IF NOT EXISTS idx_notification_districts_notification_id ON notification_districts(notification_id);
CREATE INDEX IF NOT EXISTS idx_notification_districts_district ON notification_districts(district);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
CREATE INDEX IF NOT EXISTS idx_tags_created_at ON tags(created_at);
CREATE INDEX IF NOT EXISTS idx_user_tags_created_at ON user_tags(created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_notification_member_types_created_at ON notification_member_types(created_at);
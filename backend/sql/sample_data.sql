-- Insert sample user with new name field structure
-- This is an example of how to create a user with the new schema
-- Note: Replace with actual hashed password in production

-- Sample user creation (password should be hashed)
-- INSERT INTO users (id, name, county, member_type, password_digest) VALUES 
--     (gen_random_uuid(), 'John Doe', 'Wake County', 'member', '$2a$10$example_hashed_password_here');

-- Insert 5 filler tags with DECA-relevant interests
INSERT INTO tags (id, name, color) VALUES 
    (gen_random_uuid(), 'Technology', 'FF5733'),
    (gen_random_uuid(), 'Leadership', '3498DB'),
    (gen_random_uuid(), 'Community Service', '2ECC71'),
    (gen_random_uuid(), 'Business', 'F39C12'),
    (gen_random_uuid(), 'Agriculture', '8E44AD');

-- Insert two default notifications from Trevor Bedson
INSERT INTO notifications (title, detail, description, icon, sender_name) VALUES 
    (
        'Welcome to NC DECA!', 
        'Get started with your DECA journey', 
        'Welcome to the North Carolina DECA mobile app! Here you can connect with other members, stay updated on events, and access important resources. Make sure to complete your profile and select your interests to get personalized content.',
        NULL,
        'Trevor Bedson'
    ),
    (
        'State Conference 2025', 
        'Registration now open for the annual state conference', 
        'The 2025 North Carolina DECA State Career Development Conference is approaching! This year''s event will feature competitive events, leadership workshops, and networking opportunities. Early bird registration ends March 1st, so don''t wait to secure your spot.',
        NULL,
        'Trevor Bedson'
    );
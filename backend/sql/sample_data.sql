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

-- Add language column to users table
ALTER TABLE users ADD COLUMN language TEXT DEFAULT 'en';

-- Update existing users to have English as default language
UPDATE users SET language = 'en' WHERE language IS NULL;
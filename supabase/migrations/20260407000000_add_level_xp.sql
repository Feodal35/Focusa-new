-- Add level and experience to user_profiles
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS level INTEGER DEFAULT 1;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS experience INTEGER DEFAULT 0;

-- Also ensure analytics has experience for sync logic
ALTER TABLE analytics ADD COLUMN IF NOT EXISTS experience INTEGER DEFAULT 0;

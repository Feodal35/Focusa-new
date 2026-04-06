-- Add level column to analytics table
ALTER TABLE analytics ADD COLUMN IF NOT EXISTS level INTEGER DEFAULT 1;

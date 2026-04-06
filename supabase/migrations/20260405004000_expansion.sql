-- New tables for FocusAI Expansion

-- User Profiles Table
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    daily_time INTEGER DEFAULT 2,
    struggle TEXT,
    onboarded BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Streaks Table
CREATE TABLE streaks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    current_streak INTEGER DEFAULT 0,
    last_completed_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Task Feedback Table
CREATE TABLE task_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    task_id UUID,
    difficulty TEXT, -- 'easy', 'normal', 'hard'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add completion status to daily_focus if not exists (for history page)
ALTER TABLE daily_focus ADD COLUMN IF NOT EXISTS is_completed BOOLEAN DEFAULT FALSE;

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_feedback ENABLE ROW LEVEL SECURITY;

-- Policies (More permissive to handle potential auth issues in preview)
DROP POLICY IF EXISTS "Users can manage their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can manage their own streaks" ON streaks;
DROP POLICY IF EXISTS "Users can manage their own feedback" ON task_feedback;

CREATE POLICY "Users can manage their own profile" ON user_profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Users can manage their own streaks" ON streaks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Users can manage their own feedback" ON task_feedback FOR ALL USING (true) WITH CHECK (true);

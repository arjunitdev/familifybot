-- Complete solution to update the quiz_sessions table with all required columns
-- Run this SQL in your Supabase SQL Editor

-- First, check if all required columns exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'quiz_sessions';

-- Add missing columns - run these statements one by one as needed

-- Add attempts_per_question if missing
ALTER TABLE quiz_sessions 
ADD COLUMN IF NOT EXISTS attempts_per_question JSONB DEFAULT '{}'::jsonb;

-- Add attempts_remaining if missing
ALTER TABLE quiz_sessions 
ADD COLUMN IF NOT EXISTS attempts_remaining INTEGER DEFAULT 3;

-- Add last_attempt_failed_at if missing
ALTER TABLE quiz_sessions 
ADD COLUMN IF NOT EXISTS last_attempt_failed_at TIMESTAMP WITH TIME ZONE;

-- If the table doesn't exist at all, here's the full table creation script:
/*
CREATE TABLE IF NOT EXISTS quiz_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id TEXT NOT NULL,
  user_id UUID NOT NULL,
  session_id TEXT,
  current_score INTEGER DEFAULT 0,
  total_questions INTEGER,
  correct_answers INTEGER,
  performance TEXT,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  is_completed BOOLEAN DEFAULT FALSE,
  last_activity TIMESTAMP WITH TIME ZONE,
  attempts_remaining INTEGER DEFAULT 3,
  last_attempt_failed_at TIMESTAMP WITH TIME ZONE,
  attempts_per_question JSONB DEFAULT '{}'::jsonb
);

-- Add Row Level Security policies if you haven't already
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own quiz results"
  ON quiz_sessions
  FOR SELECT
  USING (auth.uid() = user_id);
  
CREATE POLICY "Users can insert their own quiz results"
  ON quiz_sessions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);
  
CREATE POLICY "Users can update their own quiz results"
  ON quiz_sessions
  FOR UPDATE
  USING (auth.uid() = user_id);
*/

-- After running these commands, verify all columns exist:
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'quiz_sessions'
ORDER BY ordinal_position; 
-- Add missing columns to the existing quiz_sessions table
-- These are the columns that are referenced in the code but missing in your table

-- Add attempts_per_question column (this was causing the error)
ALTER TABLE public.quiz_sessions 
ADD COLUMN attempts_per_question JSONB DEFAULT '{}'::jsonb;

-- Add attempts_remaining column
ALTER TABLE public.quiz_sessions 
ADD COLUMN attempts_remaining INTEGER DEFAULT 3;

-- Add last_attempt_failed_at column
ALTER TABLE public.quiz_sessions 
ADD COLUMN last_attempt_failed_at TIMESTAMPTZ;

-- Complete the RLS policies that you started
-- Finish the SELECT policy
CREATE POLICY "Users can view their own quiz records"
ON public.quiz_sessions
FOR SELECT
USING (auth.uid() = user_id);

-- Add insert policy
CREATE POLICY "Users can insert their own quiz results"
ON public.quiz_sessions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Add update policy
CREATE POLICY "Users can update their own quiz results"
ON public.quiz_sessions
FOR UPDATE
USING (auth.uid() = user_id);

-- After running these commands, verify all columns exist:
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'quiz_sessions'
ORDER BY ordinal_position; 
-- Complete the RLS policies
-- Note: Your table schema is already correct with all required columns

-- First, check if policies already exist to avoid duplicates
SELECT policyname FROM pg_policies WHERE tablename = 'quiz_sessions';

-- Drop existing policies if needed (uncomment these if you want to recreate them)
-- DROP POLICY IF EXISTS "Users can view their own quiz records" ON public.quiz_sessions;
-- DROP POLICY IF EXISTS "Users can insert their own quiz results" ON public.quiz_sessions;
-- DROP POLICY IF EXISTS "Users can update their own quiz results" ON public.quiz_sessions;

-- Add SELECT policy (without IF NOT EXISTS which is not supported)
CREATE POLICY "Users can view their own quiz records"
ON public.quiz_sessions
FOR SELECT
USING (auth.uid() = user_id);

-- Add INSERT policy
CREATE POLICY "Users can insert their own quiz results"
ON public.quiz_sessions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Add UPDATE policy
CREATE POLICY "Users can update their own quiz results"
ON public.quiz_sessions
FOR UPDATE
USING (auth.uid() = user_id);

-- Verify policies after creation
SELECT
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM
  pg_policies
WHERE
  tablename = 'quiz_sessions'; 
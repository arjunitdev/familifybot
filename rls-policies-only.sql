-- Complete the RLS policies
-- Note: Your table schema is already correct with all required columns

-- Add SELECT policy (if not already exists)
CREATE POLICY IF NOT EXISTS "Users can view their own quiz records"
ON public.quiz_sessions
FOR SELECT
USING (auth.uid() = user_id);

-- Add INSERT policy (if not already exists)
CREATE POLICY IF NOT EXISTS "Users can insert their own quiz results"
ON public.quiz_sessions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Add UPDATE policy (if not already exists) 
CREATE POLICY IF NOT EXISTS "Users can update their own quiz results"
ON public.quiz_sessions
FOR UPDATE
USING (auth.uid() = user_id);

-- Verify policies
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
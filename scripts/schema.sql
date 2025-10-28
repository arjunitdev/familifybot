-- Create quiz_sessions table
CREATE TABLE IF NOT EXISTS quiz_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id VARCHAR(255) NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  score INTEGER NOT NULL DEFAULT 0
);

-- Create quiz_questions table
CREATE TABLE IF NOT EXISTS quiz_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  text TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_answer VARCHAR(1) NOT NULL,
  explanation TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create quiz_answers table
CREATE TABLE IF NOT EXISTS quiz_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES quiz_sessions(id),
  question_id VARCHAR(255) NOT NULL,
  attempt INTEGER NOT NULL,
  was_correct BOOLEAN NOT NULL,
  points_awarded INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_quiz_answers_session ON quiz_answers(session_id);
CREATE INDEX IF NOT EXISTS idx_quiz_sessions_user ON quiz_sessions(user_id);

-- Create a function to increment score
CREATE OR REPLACE FUNCTION increment(value integer) 
RETURNS integer AS $$
BEGIN
  RETURN value + 1;
END;
$$ LANGUAGE plpgsql;

-- Create Row Level Security (RLS) policies
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_answers ENABLE ROW LEVEL SECURITY;

-- Create policies for quiz_sessions
CREATE POLICY "Users can view their own quiz sessions"
  ON quiz_sessions FOR SELECT
  USING (auth.uid()::text = user_id OR user_id = 'guest');

CREATE POLICY "Users can create their own quiz sessions"
  ON quiz_sessions FOR INSERT
  WITH CHECK (auth.uid()::text = user_id OR user_id = 'guest');

CREATE POLICY "Users can update their own quiz sessions"
  ON quiz_sessions FOR UPDATE
  USING (auth.uid()::text = user_id OR user_id = 'guest');

-- Create policies for quiz_answers
CREATE POLICY "Users can view their own quiz answers"
  ON quiz_answers FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM quiz_sessions
    WHERE quiz_sessions.id = quiz_answers.session_id
    AND (quiz_sessions.user_id = auth.uid()::text OR quiz_sessions.user_id = 'guest')
  ));

CREATE POLICY "Users can create their own quiz answers"
  ON quiz_answers FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM quiz_sessions
    WHERE quiz_sessions.id = quiz_answers.session_id
    AND (quiz_sessions.user_id = auth.uid()::text OR quiz_sessions.user_id = 'guest')
  ));

-- Create policies for quiz_questions - all users can view
CREATE POLICY "All users can view quiz questions"
  ON quiz_questions FOR SELECT
  USING (true);

-- Only allow admin to create questions (can be managed through supabase dashboard)
CREATE POLICY "Admin can manage quiz questions"
  ON quiz_questions FOR ALL
  USING (auth.uid() IN (SELECT id FROM auth.users WHERE is_admin = true)); 
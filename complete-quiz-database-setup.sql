-- Complete Quiz System Database Setup

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Drop existing tables in reverse order to avoid constraint issues
DROP TABLE IF EXISTS quiz_responses;
DROP TABLE IF EXISTS question_embeddings;
DROP TABLE IF EXISTS quiz_sessions;
DROP TABLE IF EXISTS users;

-- Create users table
CREATE TABLE users (
  user_id UUID PRIMARY KEY,
  age_group VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create quiz_sessions table
CREATE TABLE quiz_sessions (
  session_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  score INTEGER DEFAULT 0,
  hearts_remaining INTEGER DEFAULT 3,
  CONSTRAINT fk_user
    FOREIGN KEY (user_id)
    REFERENCES users (user_id)
);

-- Create question_embeddings table
CREATE TABLE question_embeddings (
  question_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_text TEXT NOT NULL,
  correct_answer TEXT NOT NULL,
  options JSONB NOT NULL,
  embedding VECTOR(1536), -- OpenAI embedding dimension
  difficulty VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create quiz_responses table
CREATE TABLE quiz_responses (
  response_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL,
  question_id UUID NOT NULL,
  user_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  attempt_number INTEGER NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT fk_session
    FOREIGN KEY (session_id)
    REFERENCES quiz_sessions (session_id),
  CONSTRAINT fk_question
    FOREIGN KEY (question_id)
    REFERENCES question_embeddings (question_id)
);

-- Create vector matching function
CREATE OR REPLACE FUNCTION match_question_embeddings(
  query_embedding VECTOR(1536),
  similarity_threshold FLOAT,
  match_count INT
)
RETURNS TABLE (
  question_id UUID,
  question_text TEXT,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    qe.question_id,
    qe.question_text,
    1 - (qe.embedding <=> query_embedding) AS similarity
  FROM
    question_embeddings qe
  WHERE
    1 - (qe.embedding <=> query_embedding) > similarity_threshold
  ORDER BY
    similarity DESC
  LIMIT
    match_count;
END;
$$;

-- Create score increment function
CREATE OR REPLACE FUNCTION increment_score(
  session_id_param UUID,
  points INT
)
RETURNS INT
LANGUAGE plpgsql
AS $$
DECLARE
  current_score INT;
BEGIN
  -- Get current score
  SELECT score INTO current_score
  FROM quiz_sessions
  WHERE session_id = session_id_param;
  
  -- Update and return new score
  UPDATE quiz_sessions
  SET score = current_score + points
  WHERE session_id = session_id_param;
  
  RETURN current_score + points;
END;
$$;

-- Add Row Level Security policies
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_embeddings ENABLE ROW LEVEL SECURITY;

-- Users can view their own quiz sessions
CREATE POLICY "Users can view their own quiz sessions"
  ON quiz_sessions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can update their own quiz sessions
CREATE POLICY "Users can update their own quiz sessions"
  ON quiz_sessions
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can insert their own quiz sessions
CREATE POLICY "Users can insert their own quiz sessions"
  ON quiz_sessions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can view their own quiz responses
CREATE POLICY "Users can view their own quiz responses"
  ON quiz_responses
  FOR SELECT
  USING (session_id IN (
    SELECT session_id FROM quiz_sessions WHERE user_id = auth.uid()
  ));

-- Users can insert their own quiz responses
CREATE POLICY "Users can insert their own quiz responses"
  ON quiz_responses
  FOR INSERT
  WITH CHECK (session_id IN (
    SELECT session_id FROM quiz_sessions WHERE user_id = auth.uid()
  ));

-- Everyone can view question embeddings
CREATE POLICY "Everyone can view question embeddings"
  ON question_embeddings
  FOR SELECT
  USING (true);

-- Only authenticated users can insert question embeddings
CREATE POLICY "Authenticated users can insert question embeddings"
  ON question_embeddings
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated'); 
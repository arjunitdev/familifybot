-- Quiz System Database Setup

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Users Table (if not already exists)
CREATE TABLE IF NOT EXISTS users (
  user_id UUID PRIMARY KEY,
  age_group VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Quiz Sessions Table
CREATE TABLE IF NOT EXISTS quiz_sessions (
  session_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(user_id),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  score INTEGER DEFAULT 0,
  hearts_remaining INTEGER DEFAULT 3
);

-- Question Embeddings Table 
CREATE TABLE IF NOT EXISTS question_embeddings (
  question_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_text TEXT NOT NULL,
  correct_answer TEXT NOT NULL,
  options JSONB NOT NULL,
  embedding VECTOR(1536), -- OpenAI embedding dimension
  difficulty VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Quiz Responses Table
CREATE TABLE IF NOT EXISTS quiz_responses (
  response_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES quiz_sessions(session_id),
  question_id UUID REFERENCES question_embeddings(question_id),
  user_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  attempt_number INTEGER NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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
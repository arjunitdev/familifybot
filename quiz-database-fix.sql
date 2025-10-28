-- Fix foreign key constraint issues

-- 1. Check if quiz_sessions table exists and has a proper primary key
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'quiz_sessions_pkey' 
        AND conrelid = 'quiz_sessions'::regclass
    ) THEN
        -- Add primary key if missing
        ALTER TABLE quiz_sessions ADD PRIMARY KEY (session_id);
    END IF;
END
$$;

-- 2. Check if users table exists and has a proper primary key
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'users_pkey' 
        AND conrelid = 'users'::regclass
    ) THEN
        -- Add primary key if missing
        ALTER TABLE users ADD PRIMARY KEY (user_id);
    END IF;
END
$$;

-- 3. Check if question_embeddings table exists and has a proper primary key
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'question_embeddings_pkey' 
        AND conrelid = 'question_embeddings'::regclass
    ) THEN
        -- Add primary key if missing
        ALTER TABLE question_embeddings ADD PRIMARY KEY (question_id);
    END IF;
END
$$;

-- 4. Drop and recreate quiz_responses table with proper references
DROP TABLE IF EXISTS quiz_responses;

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

-- 5. Fix foreign key in quiz_sessions if needed
DO $$
BEGIN
    -- First drop the constraint if it exists
    BEGIN
        ALTER TABLE quiz_sessions DROP CONSTRAINT IF EXISTS quiz_sessions_user_id_fkey;
    EXCEPTION
        WHEN undefined_object THEN
            -- Constraint doesn't exist, so continue
    END;
    
    -- Then add it back properly
    ALTER TABLE quiz_sessions ADD CONSTRAINT quiz_sessions_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES users (user_id);
END
$$;

-- 6. Apply Row Level Security
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_embeddings ENABLE ROW LEVEL SECURITY;

-- 7. Create RLS policies
CREATE POLICY IF NOT EXISTS "Users can view their own quiz sessions"
  ON quiz_sessions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update their own quiz sessions"
  ON quiz_sessions
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can insert their own quiz sessions"
  ON quiz_sessions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can view their own quiz responses"
  ON quiz_responses
  FOR SELECT
  USING (session_id IN (
    SELECT session_id FROM quiz_sessions WHERE user_id = auth.uid()
  ));

CREATE POLICY IF NOT EXISTS "Users can insert their own quiz responses"
  ON quiz_responses
  FOR INSERT
  WITH CHECK (session_id IN (
    SELECT session_id FROM quiz_sessions WHERE user_id = auth.uid()
  ));

CREATE POLICY IF NOT EXISTS "Everyone can view question embeddings"
  ON question_embeddings
  FOR SELECT
  USING (true);

CREATE POLICY IF NOT EXISTS "Authenticated users can insert question embeddings"
  ON question_embeddings
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated'); 
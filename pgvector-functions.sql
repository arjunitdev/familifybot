-- Function to match question embeddings using cosine similarity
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

-- Function to increment score in quiz_sessions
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
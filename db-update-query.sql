-- SQL query to add the missing attempts_per_question column
ALTER TABLE quiz_sessions 
ADD COLUMN attempts_per_question JSONB DEFAULT '{}'::jsonb;

-- If you encounter errors with the above query, try this alternative
-- ALTER TABLE quiz_sessions 
-- ADD COLUMN attempts_per_question JSON DEFAULT '{}';

-- After adding the column, you might want to verify the table structure:
-- SELECT column_name, data_type 
-- FROM information_schema.columns 
-- WHERE table_name = 'quiz_sessions'; 
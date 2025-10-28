-- Insert a test user into the users table

-- First, check if the user already exists
DO $$
DECLARE
    test_user_id UUID := auth.uid();
BEGIN
    -- If test_user_id is null (not authenticated), use a fixed UUID
    IF test_user_id IS NULL THEN
        test_user_id := '00000000-0000-0000-0000-000000000000'::UUID;
    END IF;
    
    -- Insert the user if they don't exist
    INSERT INTO users (user_id, age_group)
    VALUES (test_user_id, 'elementary')
    ON CONFLICT (user_id) DO NOTHING;
    
    -- Output confirmation message
    RAISE NOTICE 'Test user inserted or already exists with user_id: %', test_user_id;
END
$$;

-- Alternative method: Insert using direct UUID if you're not authenticated
-- Uncomment this and run if the above method doesn't work due to auth.uid() being null

/*
INSERT INTO users (user_id, age_group)
VALUES ('00000000-0000-0000-0000-000000000000', 'elementary')
ON CONFLICT (user_id) DO NOTHING;
*/

-- If you need to know your actual auth.uid() value, uncomment and run this:
/*
SELECT auth.uid() AS current_user_id;
*/ 
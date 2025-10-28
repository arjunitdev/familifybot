# Quiz System Setup Guide

This guide will walk you through setting up the quiz system with OpenAI and Supabase integration. The quiz system features:
- OpenAI-generated questions
- Vector embeddings for similarity search
- Multiple attempt scoring
- Hearts-based gameplay
- Comprehensive history tracking

## Prerequisites

- Supabase account and project
- OpenAI API key
- Node.js and npm installed

## Step 1: Database Setup

1. Log in to your Supabase dashboard.
2. Open the SQL Editor.
3. Execute the database setup script `quiz-database-setup.sql`.
4. Execute the pgvector functions script `pgvector-functions.sql`.

Make sure the pgvector extension is enabled in your Supabase project. Go to:
- **Database** > **Extensions** > Search for "vector" > Enable

## Step 2: Environment Variables

Create a `.env` file in your project root with the following variables:

```
VITE_SUPABASE_URL=https://your-project-url.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_OPENAI_API_KEY=your-openai-api-key
```

Replace the placeholder values with your actual Supabase and OpenAI credentials.

## Step 3: Install Dependencies

Run the following command to install required dependencies:

```bash
npm install uuid @types/uuid openai @supabase/supabase-js
```

## Step 4: Implement Services

The implementation includes several key files:

1. `src/lib/openai.ts` - Service to interact with OpenAI API
2. `src/lib/quizService.ts` - Service to interact with Supabase
3. `src/contexts/QuizContext.tsx` - Context for managing quiz state
4. `src/components/QuizQuestion.tsx` - Component for displaying questions
5. `src/components/QuizHistory.tsx` - Component for displaying quiz history
6. `src/pages/QuizPage.tsx` - Main quiz page

## Step 5: Quiz Workflow Implementation

The quiz follows this workflow:

1. **Quiz Session Initialization**
   - Create a new entry in the `quiz_sessions` table
   - Set default score to 0 and hearts to 3

2. **Question Generation**
   - Use OpenAI to generate multiple-choice questions
   - Create embeddings for similarity search
   - Store questions and embeddings in the database

3. **Answer Handling**
   - First attempt correct: +10 points
   - Second attempt correct: +5 points
   - Incorrect answers reduce hearts
   - Session ends when hearts reach 0

4. **History Tracking**
   - Log all responses in the `quiz_responses` table
   - Track sessions in the `quiz_sessions` table
   - Provide detailed history view for users

## Testing the Implementation

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to the quiz page through your application.

3. Log in to test the full functionality with user authentication.

## Troubleshooting

**Vector Similarity Search Issues**
- Ensure the pgvector extension is properly enabled
- Check that embeddings are correctly formatted as VECTOR(1536)

**OpenAI API Issues**
- Verify your API key is correct
- Check rate limits on your OpenAI account

**Database Connection Issues**
- Confirm your Supabase credentials are correct
- Check network connectivity to Supabase

## Further Enhancements

- Implement question categories
- Add difficulty levels
- Create leaderboards for competitive play
- Implement daily rewards for regular users 
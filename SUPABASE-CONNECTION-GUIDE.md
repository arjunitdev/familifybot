# Supabase Connection Guide for Quiz System

This guide will help you set up the Supabase database connection for the quiz system.

## 1. Create a Supabase Project

1. Go to [Supabase](https://supabase.com/) and sign up or log in.
2. Create a new project with your desired project name.
3. Choose a region close to your users for better performance.
4. Set a secure database password (keep this safe).

## 2. Enable pgvector Extension

1. In your Supabase dashboard, navigate to **Database** → **Extensions**.
2. Search for "vector" and toggle the switch to enable the extension.
3. This is required for the similarity search feature.

## 3. Set Up Database Tables

1. In your Supabase dashboard, go to **SQL Editor**.
2. Copy and paste the contents of `quiz-database-setup.sql` from this project.
3. Click **Run** to create all necessary tables with proper relationships.

## 4. Create Database Functions

1. Stay in the **SQL Editor**.
2. Copy and paste the contents of `pgvector-functions.sql` from this project.
3. Click **Run** to create the required functions for vector similarity search and score updating.

## 5. Get Your API Credentials

1. Go to **Project Settings** → **API**.
2. You'll find your project URL and anon key here.
3. Copy these values for the next step.

## 6. Configure Environment Variables

Create a `.env` file in your project root with these values:

```
VITE_SUPABASE_URL=https://your-project-url.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_OPENAI_API_KEY=your-openai-api-key
```

Replace the placeholders with your actual Supabase credentials.

## 7. Testing the Connection

1. Start your development server with `npm run dev`.
2. Navigate to the quiz page in your application.
3. If the quiz loads without errors, your connection is working!

## Troubleshooting

**Error: "relation "quiz_sessions" does not exist"**
- Make sure you've run the database setup SQL correctly.
- Check that you're using the correct project URL and API key.

**Error: "extension "vector" does not exist"**
- Make sure you've enabled the pgvector extension in your Supabase dashboard.

**Authentication Errors**
- Verify your environment variables are correctly set.
- Check that the RLS (Row Level Security) policies are properly set up.

## Database Schema Overview

- **users**: Stores user information and age group
- **quiz_sessions**: Tracks active quiz sessions with hearts and scores
- **question_embeddings**: Stores questions with vector embeddings
- **quiz_responses**: Logs user answers with attempt information

## Row Level Security (RLS)

The setup includes RLS policies to ensure:
- Users can only access their own quiz sessions
- Users can only view and create their own quiz responses
- Everyone can view question embeddings, but only authenticated users can create them

For more detailed information, refer to the main README-QUIZ-SETUP.md file. 
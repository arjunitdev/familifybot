# Quiz Feature Documentation

This document explains the quiz functionality, its features, and how to use it.

## Core Functionality

The quiz provides an interactive, unlimited question experience with an attempts-based scoring system and persistent state management.

### Key Features

#### Unlimited Questions System
- Questions never end - after the pre-defined questions, new ones are dynamically generated
- Seamless progression through endless questions
- Variety of difficulty levels and topics

#### Attempts-Based Scoring Mechanism
- First correct attempt: 10 points
- Second correct attempt: 5 points
- Third or later correct attempt: 0 points
- Attempts counter only increments on wrong answers

#### Daily Attempts Limit
- 3 attempts limit per question
- Limited daily attempts (10) that reset at midnight
- "Try again tomorrow" message when attempts are exhausted
- Manual reset button for convenience during development

#### User Interface Elements
- Clean, responsive question cards
- Visual attempt counter showing progress (1/3, 2/3, 3/3)
- Clear feedback messages for correct/incorrect answers
- Points awarded indicator
- Navigation with back button to previous questions

#### Progress Persistence
- Quiz state persists through page refreshes via localStorage
- For logged-in users, progress is saved to Supabase database
- Guest mode available without login

## Setup and Installation

1. Install dependencies:
   ```
   npm install
   ```

2. Start both the server and client:
   ```
   npm run start
   ```

   This will start:
   - The quiz API server on port 3001
   - The frontend application on port 8080 (or next available port)

3. Alternatively, you can run them separately:
   - Server: `npm run server`
   - Client: `npm run dev`

4. Database setup (optional for user progress persistence)
   - Create a Supabase account and project
   - Run the SQL script provided in the database setup screen
   - Update the Supabase connection details in your environment

## How to Use

1. Navigate to the Quiz page in the application
2. Answer questions by selecting one of the multiple-choice options
3. Track your score and attempts in the scoreboard
4. Use the "Previous Question" button to revisit earlier questions
5. Complete the quiz at any time to see your summary
6. Continue with new questions or reset your attempts

## Scoring System

- First correct attempt: +10 points
- Second correct attempt: +5 points
- Third or later attempt: +0 points

## Developer Notes

### State Management
- Quiz state is managed via React Context (QuizContext)
- LocalStorage is used for client-side persistence
- Supabase integration for authenticated users

### Server API Endpoints
- `POST /api/quiz/start` - Start a new quiz session
- `POST /api/quiz/answer` - Submit an answer
- `GET /api/quiz/next` - Get the next question
- `GET /api/quiz/previous` - Go back to the previous question
- `POST /api/quiz/complete` - End the quiz and get summary

### Database Schema
The quiz uses a `quiz_sessions` table with the following structure:
```sql
CREATE TABLE quiz_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id TEXT NOT NULL,
  user_id UUID NOT NULL,
  session_id TEXT,
  current_score INTEGER DEFAULT 0,
  total_questions INTEGER,
  correct_answers INTEGER,
  performance TEXT,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  is_completed BOOLEAN DEFAULT FALSE,
  last_activity TIMESTAMP WITH TIME ZONE,
  attempts_remaining INTEGER DEFAULT 10,
  last_attempt_failed_at TIMESTAMP WITH TIME ZONE,
  attempts_per_question JSONB DEFAULT '{}'::jsonb
);
``` 
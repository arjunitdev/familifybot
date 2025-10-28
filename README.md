# Familify - Family Quiz App

Familyfy is a fun and educational quiz application designed for families. It provides interactive learning experiences with real-time chat, quizzes, and engaging content for all ages.

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Add your OpenAI API key to the `.env` file:
```
VITE_OPENAI_API_KEY=your_api_key_here
```

3. Start the server in one terminal:
```bash
node src/server/server.js
```

4. Start the frontend in another terminal:
```bash
npm run dev
```

## Troubleshooting

If you see "Failed to fetch" errors:
1. Make sure the server is running on port 3001
2. Check the server console for any error messages
3. Ensure your API key is correctly set in the `.env` file
4. The server status indicator at the top of the chat will show connection status

## Features

- Real-time streaming responses from GPT-3.5-turbo
- Kid-friendly mode with appropriate prompts
- Beautiful chat UI with animations
- Support for system prompts and context
- Server connection status indicator

## Architecture

The application consists of:
- React frontend with streaming support
- Express backend that proxies OpenAI's streaming API
- Server-Sent Events (SSE) for real-time updates

## Quiz Feature

The project includes an interactive quiz feature designed specifically for children. The quiz provides an engaging learning experience with instant feedback and score tracking.

### Quiz Features

- Real-time scoring and feedback
- Two attempts per question (10 points for correct first attempt, 5 points for correct second attempt)
- Animated feedback for right/wrong answers
- End of quiz summary with star rating
- Progress saved in Supabase database

### Setting Up the Quiz Feature

1. Initialize the database tables:
```bash
cd scripts
node init-database.js
```

2. Ensure Supabase environment variables are set in your `.env` file:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### How the Quiz Works

1. User enters the quiz from the Kids experience
2. A session is created in the database
3. Questions are retrieved from OpenAI or the database
4. User gets two attempts per question with different point values
5. Scores are tracked in real-time
6. Summary shown at the end with option to play again

### Technical Implementation

- Backend: Express server with OpenAI integration and Supabase database
- Frontend: React components with Tailwind CSS styling
- State Management: React Context API
- Animations: Lottie for feedback animations

## How can I edit this code?

There are several ways of editing your application.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS


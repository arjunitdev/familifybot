import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Initialize environment variables
dotenv.config();

// Create Express server
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Mock quiz questions - enhanced with more questions for unlimited mode
const quizQuestions = [
  {
    id: 1,
    question: "What sound does a lion make?",
    options: ["Roar", "Meow", "Chirp", "Bark"],
    correct_answer: "Roar",
    difficulty: "easy",
    category: "animals"
  },
  {
    id: 2,
    question: "Which animal has a long trunk?",
    options: ["Giraffe", "Elephant", "Zebra", "Monkey"],
    correct_answer: "Elephant",
    difficulty: "easy",
    category: "animals"
  },
  {
    id: 3,
    question: "What color are pandas mostly?",
    options: ["Black and white", "Brown", "White", "Red"],
    correct_answer: "Black and white",
    difficulty: "easy",
    category: "animals"
  },
  {
    id: 4,
    question: "Which animal hops?",
    options: ["Dog", "Cat", "Kangaroo", "Snake"],
    correct_answer: "Kangaroo",
    difficulty: "easy",
    category: "animals"
  },
  {
    id: 5,
    question: "What do bees make?",
    options: ["Milk", "Honey", "Juice", "Water"],
    correct_answer: "Honey",
    difficulty: "easy",
    category: "animals"
  },
  {
    id: 6,
    question: "Which animal can fly?",
    options: ["Penguin", "Bat", "Dolphin", "Tiger"],
    correct_answer: "Bat",
    difficulty: "medium",
    category: "animals"
  },
  {
    id: 7,
    question: "How many legs does a spider have?",
    options: ["4", "6", "8", "10"],
    correct_answer: "8",
    difficulty: "medium",
    category: "animals"
  },
  {
    id: 8,
    question: "Which animal sleeps upside down?",
    options: ["Sloth", "Koala", "Bat", "Possum"],
    correct_answer: "Bat",
    difficulty: "medium",
    category: "animals"
  },
  {
    id: 9,
    question: "What is a baby frog called?",
    options: ["Calf", "Kitten", "Tadpole", "Puppy"],
    correct_answer: "Tadpole",
    difficulty: "medium",
    category: "animals"
  },
  {
    id: 10,
    question: "Which ocean creature has three hearts?",
    options: ["Shark", "Octopus", "Whale", "Jellyfish"],
    correct_answer: "Octopus",
    difficulty: "hard",
    category: "animals"
  }
];

// Function to generate unlimited questions when we run out
function generateNewQuestion(sessionId) {
  // Create new questions with a unique ID based on existing ones
  const maxId = Math.max(...quizQuestions.map(q => q.id), 0);
  const newId = maxId + 1 + Math.floor(Math.random() * 1000);
  
  // Enhanced templates for generating more diverse questions
  const templates = [
    {
      question: "Which animal is known for its long neck?",
      options: ["Giraffe", "Crocodile", "Turtle", "Rabbit"],
      correct_answer: "Giraffe",
      difficulty: "easy",
      category: "animals"
    },
    {
      question: "What animal is known as the king of the jungle?",
      options: ["Tiger", "Lion", "Cheetah", "Wolf"],
      correct_answer: "Lion",
      difficulty: "easy",
      category: "animals"
    },
    {
      question: "Which bird cannot fly?",
      options: ["Eagle", "Penguin", "Sparrow", "Hawk"],
      correct_answer: "Penguin",
      difficulty: "medium",
      category: "animals"
    },
    {
      question: "What is the largest land animal?",
      options: ["Giraffe", "Rhinoceros", "Hippopotamus", "Elephant"],
      correct_answer: "Elephant",
      difficulty: "medium",
      category: "animals"
    },
    {
      question: "Which animal can change its color to match the environment?",
      options: ["Lizard", "Chameleon", "Frog", "Snake"],
      correct_answer: "Chameleon",
      difficulty: "hard",
      category: "animals"
    },
    // Adding more question templates for variety
    {
      question: "Which animal is a marsupial?",
      options: ["Kangaroo", "Lion", "Elephant", "Giraffe"],
      correct_answer: "Kangaroo",
      difficulty: "medium",
      category: "animals"
    },
    {
      question: "What is a baby rabbit called?",
      options: ["Kitten", "Puppy", "Kit", "Calf"],
      correct_answer: "Kit",
      difficulty: "hard",
      category: "animals"
    },
    {
      question: "Which of these animals hibernates?",
      options: ["Bear", "Giraffe", "Dolphin", "Tiger"],
      correct_answer: "Bear",
      difficulty: "medium",
      category: "animals"
    },
    {
      question: "What is the fastest land animal?",
      options: ["Cheetah", "Lion", "Gazelle", "Ostrich"],
      correct_answer: "Cheetah",
      difficulty: "medium",
      category: "animals"
    },
    {
      question: "Which animal has the best sense of smell?",
      options: ["Dog", "Elephant", "Bear", "Shark"],
      correct_answer: "Bear",
      difficulty: "hard",
      category: "animals"
    }
  ];
  
  // Pick a random template
  const template = templates[Math.floor(Math.random() * templates.length)];
  
  // Create a new question with a unique ID
  return {
    id: newId,
    question: template.question,
    options: template.options,
    correct_answer: template.correct_answer,
    difficulty: template.difficulty,
    category: "animals"
  };
}

// Store active quiz sessions with enhanced data model
const activeSessions = {};

// Session cleanup - remove sessions older than 10 minutes
const SESSION_TIMEOUT = 10 * 60 * 1000; // 10 minutes
setInterval(() => {
  const now = Date.now();
  Object.keys(activeSessions).forEach(sessionId => {
    if (now - activeSessions[sessionId].createdAt > SESSION_TIMEOUT) {
      console.log(`Cleaning up expired session: ${sessionId}`);
      delete activeSessions[sessionId];
    }
  });
}, 60000); // Check every minute

// API Routes

// Start a new quiz
app.post('/api/quiz/start', (req, res) => {
  console.log('Received request to start quiz:', req.body);
  
  try {
    const sessionId = `session_${Date.now()}`;
    
    // Initialize a new quiz session with shuffled questions
    activeSessions[sessionId] = {
      questions: [...quizQuestions].sort(() => Math.random() - 0.5),
      currentQuestionIndex: 0,
      answers: [],
      score: 0,
      // Add tracking for attempts
      attemptsByQuestion: {},
      createdAt: Date.now()
    };
    
    const session = activeSessions[sessionId];
    const currentQuestion = session.questions[session.currentQuestionIndex];
    
    console.log(`Quiz started: Session ID: ${sessionId}`);
    
    res.json({
      success: true,
      session_id: sessionId,
      question: {
        id: currentQuestion.id,
        question: currentQuestion.question,
        options: currentQuestion.options
      }
    });
  } catch (error) {
    console.error('Error starting quiz:', error);
    res.status(500).json({ success: false, error: 'Failed to start quiz' });
  }
});

// Submit an answer
app.post('/api/quiz/answer', (req, res) => {
  console.log('Received answer submission:', req.body);
  
  try {
    const { session_id, answer, attempt_number } = req.body;
    
    if (!session_id || !activeSessions[session_id]) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }
    
    const session = activeSessions[session_id];
    const currentQuestion = session.questions[session.currentQuestionIndex];
    
    // Double check we're using the right question for validation
    console.log('Validating answer against question:', currentQuestion.id, currentQuestion.question);
    console.log('Correct answer is:', currentQuestion.correct_answer);
    console.log('User submitted:', answer);
    
    // Check if the answer is correct
    const isCorrect = currentQuestion.correct_answer === answer;
    
    // Initialize the attempts for this question if not already tracked
    if (!session.attemptsByQuestion[currentQuestion.id]) {
      session.attemptsByQuestion[currentQuestion.id] = 0;
    }
    
    // Only increment attempts for incorrect answers
    if (!isCorrect) {
      session.attemptsByQuestion[currentQuestion.id]++;
    }
    
    // Record the answer
    session.answers.push({
      question_id: currentQuestion.id,
      answer,
      is_correct: isCorrect,
      attempt_number: attempt_number || session.attemptsByQuestion[currentQuestion.id]
    });
    
    // Update score if correct - just a base count of correct answers
    if (isCorrect) {
      session.score += 1;
    }
    
    console.log(`Answer submitted for session ${session_id}: ${answer}, Correct: ${isCorrect}, Attempt: ${session.attemptsByQuestion[currentQuestion.id]}`);
    
    res.json({
      success: true,
      is_correct: isCorrect,
      correct_answer: currentQuestion.correct_answer,
      base_score: session.score,
      attempt_number: session.attemptsByQuestion[currentQuestion.id]
    });
  } catch (error) {
    console.error('Error processing answer:', error);
    res.status(500).json({ success: false, error: 'Failed to process answer' });
  }
});

// Get the next question
app.get('/api/quiz/next', (req, res) => {
  console.log('Received request for next question:', req.query);
  
  try {
    const { session_id } = req.query;
    
    if (!session_id || !activeSessions[session_id]) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }
    
    const session = activeSessions[session_id];
    
    // Store the current question index in history for the back button
    if (!session.questionHistory) {
      session.questionHistory = [];
    }
    session.questionHistory.push(session.currentQuestionIndex);
    
    // Move to the next question
    session.currentQuestionIndex += 1;
    
    // If we've reached the end of the predefined questions, generate a new one
    if (session.currentQuestionIndex >= session.questions.length) {
      console.log('Generating new question for unlimited mode');
      const newQuestion = generateNewQuestion(session_id);
      session.questions.push(newQuestion);
      console.log('New question generated:', newQuestion.question);
    }
    
    const currentQuestion = session.questions[session.currentQuestionIndex];
    
    console.log(`Next question for session ${session_id}: Question ${session.currentQuestionIndex + 1}`);
    
    res.json({
      success: true,
      question: {
        id: currentQuestion.id,
        question: currentQuestion.question,
        options: currentQuestion.options
      },
      has_previous: session.questionHistory.length > 0
    });
  } catch (error) {
    console.error('Error getting next question:', error);
    res.status(500).json({ success: false, error: 'Failed to get next question' });
  }
});

// Go back to the previous question
app.get('/api/quiz/previous', (req, res) => {
  console.log('Received request to go back to previous question:', req.query);
  
  try {
    const { session_id } = req.query;
    
    if (!session_id || !activeSessions[session_id]) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }
    
    const session = activeSessions[session_id];
    
    // Check if we have a previous question to go back to
    if (!session.questionHistory || session.questionHistory.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'No previous question available'
      });
    }
    
    // Pop the last index from history
    const previousIndex = session.questionHistory.pop();
    session.currentQuestionIndex = previousIndex;
    
    const currentQuestion = session.questions[session.currentQuestionIndex];
    
    console.log(`Going back to previous question for session ${session_id}: Question ${session.currentQuestionIndex + 1}`);
    
    res.json({
      success: true,
      question: {
        id: currentQuestion.id,
        question: currentQuestion.question,
        options: currentQuestion.options
      },
      has_previous: session.questionHistory.length > 0
    });
  } catch (error) {
    console.error('Error getting previous question:', error);
    res.status(500).json({ success: false, error: 'Failed to get previous question' });
  }
});

// Complete the quiz
app.post('/api/quiz/complete', (req, res) => {
  console.log('Received request to complete quiz:', req.body);
  
  try {
    const { session_id } = req.body;
    
    if (!session_id || !activeSessions[session_id]) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }
    
    const session = activeSessions[session_id];
    const totalQuestions = session.currentQuestionIndex + 1; // Include current question
    const baseScore = session.score;
    const correctAnswers = session.answers.filter(a => a.is_correct).length;
    
    // Calculate total score including attempt-based points
    let totalScore = 0;
    
    session.answers.forEach(answer => {
      if (answer.is_correct) {
        // First attempt: 10 points, second attempt: 5 points, others: 0
        if (answer.attempt_number === 1) {
          totalScore += 10;
        } else if (answer.attempt_number === 2) {
          totalScore += 5;
        }
      }
    });
    
    // Clean up the session
    delete activeSessions[session_id];
    
    console.log(`Quiz completed for session ${session_id}: Score ${totalScore}, Correct Answers: ${correctAnswers}/${totalQuestions}`);
    
    res.json({
      success: true,
      session_id,
      score: totalScore,
      total_questions: totalQuestions,
      correct_answers: correctAnswers,
      summary: {
        total_questions: totalQuestions,
        correct_answers: correctAnswers,
        score: totalScore,
        performance: totalScore >= (totalQuestions * 7) ? 'Great job!' : 'Keep practicing!'
      }
    });
  } catch (error) {
    console.error('Error completing quiz:', error);
    res.status(500).json({ success: false, error: 'Failed to complete quiz' });
  }
});

// Test endpoint
app.get('/', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

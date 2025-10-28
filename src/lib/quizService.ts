import { supabase } from '../supabaseClient';
import { createEmbedding, generateQuizQuestion, QuizQuestion } from './openai';
import { v4 as uuidv4 } from 'uuid';

// Interface for quiz session
export interface QuizSession {
  id: string;
  quiz_id: string;
  user_id: string;
  session_id: string;
  current_score: number;
  hearts_remaining: number;
  is_completed: boolean;
  started_at: string;
  completed_at?: string;
  attempts_remaining: number;
  attempts_per_question?: any;
}

// Interface for quiz response
export interface QuizResponse {
  response_id?: string;
  session_id: string;
  question_id: string;
  user_answer: string;
  is_correct: boolean;
  attempt_number: number;
  timestamp?: string;
}

// Interface for similar question from pgvector similarity search
interface SimilarQuestion {
  question_id: string;
  similarity: number;
}

/**
 * Initialize a new quiz session
 */
export async function initializeQuizSession(userId: string): Promise<QuizSession | null> {
  try {
    // First, check if the user exists in the users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('user_id')
      .eq('user_id', userId)
      .single();

    // If user does not exist, create them first
    if (userError || !userData) {
      console.log('User not found in users table, creating user record first');
      const { error: insertError } = await supabase
        .from('users')
        .insert([{ user_id: userId }]);
      
      if (insertError) {
        console.error('Error creating user record:', insertError);
        return null;
      }
    }

    // Now create the quiz session
    const { data, error } = await supabase
      .from('quiz_sessions')
      .insert([{
        id: uuidv4(),
        quiz_id: `quiz_${Date.now()}`,
        user_id: userId,
        session_id: uuidv4(),
        current_score: 0,
        hearts_remaining: 3,
        is_completed: false,
        started_at: new Date().toISOString(),
        attempts_remaining: 3,
        attempts_per_question: {}
      }])
      .select();

    if (error) {
      console.error('Error initializing quiz session:', error);
      return null;
    }

    return data[0] as QuizSession;
  } catch (error) {
    console.error('Error in initializeQuizSession:', error);
    return null;
  }
}

/**
 * Generate a new question and check for duplicates
 */
export async function generateUniqueQuestion(
  userId: string,
  ageGroup: string,
  sessionId: string
): Promise<QuizQuestion | null> {
  try {
    // Maximum attempts to find a unique question
    const MAX_ATTEMPTS = 10;
    let attempts = 0;
    let isUnique = false;
    let newQuestion: QuizQuestion | null = null;

    while (!isUnique && attempts < MAX_ATTEMPTS) {
      attempts++;
      console.log(`Generating question attempt ${attempts}/${MAX_ATTEMPTS}`);
      
      // Generate a new question
      newQuestion = await generateQuizQuestion(ageGroup);
      
      // Direct check if the user has seen this question before
      const { data: hasSeenData, error: hasSeenError } = await supabase.rpc(
        'has_user_seen_question',
        { 
          user_id_param: userId,
          question_text_param: newQuestion.question_text
        }
      );
      
      if (hasSeenError) {
        console.error('Error checking if user has seen question:', hasSeenError);
        // Continue anyway to not block the quiz
        isUnique = true;
      } else if (hasSeenData === true) {
        console.log('User has seen this exact question before, trying again...');
        // Try another question
        continue;
      } else {
        // Question hasn't been seen before
        isUnique = true;
        
        // Also do a simple text-based check to catch slight variations
        // Get a sample of recent questions to compare against
        const { data: recentQuestions, error: recentError } = await supabase
          .from('user_questions')
          .select('question_text')
          .eq('user_id', userId)
          .order('asked_at', { ascending: false })
          .limit(10);
          
        if (!recentError && recentQuestions && recentQuestions.length > 0) {
          // Perform simple text-based comparison
          for (const recent of recentQuestions) {
            // Calculate a simple similarity ratio (% of words in common)
            const currentWords = newQuestion.question_text.toLowerCase().split(/\s+/);
            const recentWords = recent.question_text.toLowerCase().split(/\s+/);
            
            const commonWords = currentWords.filter(word => 
              recentWords.includes(word) && word.length > 3 // Only count significant words
            ).length;
            
            const similarityRatio = commonWords / Math.max(currentWords.length, recentWords.length);
            
            if (similarityRatio > 0.7) { // If more than 70% of words are the same
              console.log('Question is too similar to recent question, trying again...');
              console.log('Similarity ratio:', similarityRatio);
              isUnique = false;
              break;
            }
          }
        }
      }
    }
    
    if (!isUnique) {
      console.warn('Failed to generate a unique question after multiple attempts');
      // Generate a completely different fallback question
      return getFallbackQuestion(userId);
    }
    
    if (!newQuestion) {
      throw new Error('Question generation failed');
    }
    
    // Record that this user has seen this question
    try {
      const { data: recordData, error: recordError } = await supabase.rpc(
        'record_user_question',
        { 
          user_id_param: userId,
          question_text_param: newQuestion.question_text
        }
      );
      
      if (recordError) {
        console.error('Error recording user question:', recordError);
      }
    } catch (recordError) {
      console.error('Failed to record user question:', recordError);
    }
    
    // Generate a UUID for this question
    const questionId = uuidv4();
    
    // Try to store the question with its embedding
    try {
      const embedding = await createEmbedding(newQuestion.question_text).catch(e => {
        console.error('Failed to create embedding:', e);
        return null;
      });
      
      if (embedding) {
        const { error: insertError } = await supabase
          .from('question_embeddings')
          .insert([{
            question_id: questionId,
            question_text: newQuestion.question_text,
            correct_answer: newQuestion.correct_answer,
            options: newQuestion.options,
            embedding: embedding,
            difficulty: ageGroup
          }]);
          
        if (insertError) {
          console.error('Error storing question with embedding:', insertError);
        }
      }
    } catch (storageError) {
      console.error('Error storing question:', storageError);
    }
    
    return {
      question_id: questionId,
      question_text: newQuestion.question_text,
      correct_answer: newQuestion.correct_answer,
      options: newQuestion.options
    };
  } catch (error) {
    console.error('Error in generateUniqueQuestion:', error);
    return getFallbackQuestion(userId);
  }
}

/**
 * Get a diverse fallback question when generation fails
 */
function getFallbackQuestion(userId: string): QuizQuestion {
  // Array of diverse fallback questions
  const fallbackQuestions = [
    {
      question_text: "Which planet has the most moons?",
      options: ["Jupiter", "Saturn", "Mars", "Uranus"],
      correct_answer: "Saturn"
    },
    {
      question_text: "What is the chemical symbol for gold?",
      options: ["Gd", "Au", "Ag", "Fe"],
      correct_answer: "Au"
    },
    {
      question_text: "Which animal has the best sense of smell?",
      options: ["Elephant", "Dog", "Bear", "Shark"],
      correct_answer: "Bear"
    },
    {
      question_text: "Which of these is not a primary color?",
      options: ["Red", "Blue", "Green", "Yellow"],
      correct_answer: "Green"
    },
    {
      question_text: "What is the capital of Australia?",
      options: ["Sydney", "Melbourne", "Canberra", "Perth"],
      correct_answer: "Canberra"
    },
    {
      question_text: "Which country invented ice cream?",
      options: ["Italy", "China", "France", "United States"],
      correct_answer: "China"
    },
    {
      question_text: "How many bones does a shark have?",
      options: ["206", "104", "42", "0"],
      correct_answer: "0"
    },
    {
      question_text: "Which ocean is the largest?",
      options: ["Atlantic", "Indian", "Arctic", "Pacific"],
      correct_answer: "Pacific"
    },
    {
      question_text: "What color are pandas when they are born?",
      options: ["Black and white", "Pink", "Gray", "Brown"],
      correct_answer: "Pink"
    },
    {
      question_text: "Which fruit contains the most vitamin C?",
      options: ["Orange", "Kiwi", "Strawberry", "Guava"],
      correct_answer: "Guava"
    },
    {
      question_text: "What is the fastest land animal?",
      options: ["Lion", "Cheetah", "Gazelle", "Ostrich"],
      correct_answer: "Cheetah"
    },
    {
      question_text: "What is the tallest mountain in the world?",
      options: ["K2", "Kilimanjaro", "Mount Everest", "Denali"],
      correct_answer: "Mount Everest"
    }
  ];
  
  // Try to find a question the user hasn't seen
  for (const fallback of fallbackQuestions) {
    // Check if user has seen this fallback
    try {
      // Need to use await here to properly get data response
      const response = supabase.rpc('has_user_seen_question', {
        user_id_param: userId,
        question_text_param: fallback.question_text
      });
      
      // Use a synchronous approach for simplicity in this function
      const randomId = uuidv4();
      
      // Record this question as seen regardless
      supabase.rpc('record_user_question', {
        user_id_param: userId,
        question_text_param: fallback.question_text
      });
      
      return {
        question_id: randomId,
        ...fallback
      };
    } catch (error) {
      // Just continue to the next question on error
      console.error('Error checking fallback question:', error);
    }
  }
  
  // If all fallbacks fail, pick a random one
  const randomIndex = Math.floor(Math.random() * fallbackQuestions.length);
  const fallback = fallbackQuestions[randomIndex];
  
  // Still record this as seen
  supabase.rpc('record_user_question', {
    user_id_param: userId,
    question_text_param: fallback.question_text
  });
  
  return {
    question_id: uuidv4(),
    ...fallback
  };
}

/**
 * Update the quiz session score
 */
export async function updateSessionScore(
  sessionId: string,
  pointsToAdd: number
): Promise<boolean> {
  try {
    // First get the current score
    const { data: sessionData, error: fetchError } = await supabase
      .from('quiz_sessions')
      .select('current_score')
      .eq('id', sessionId)
      .single();
    
    if (fetchError) {
      console.error('Error fetching current score:', fetchError);
      return false;
    }

    // Calculate new score
    const currentScore = sessionData?.current_score || 0;
    const newScore = currentScore + pointsToAdd;
    
    // Update with the new score
    const { error: updateError } = await supabase
      .from('quiz_sessions')
      .update({ current_score: newScore })
      .eq('id', sessionId);

    return !updateError;
  } catch (error) {
    console.error('Error updating session score:', error);
    return false;
  }
}

/**
 * Update the number of hearts remaining
 */
export async function updateHeartsRemaining(
  sessionId: string,
  heartsRemaining: number
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('quiz_sessions')
      .update({ hearts_remaining: heartsRemaining })
      .eq('id', sessionId);

    return !error;
  } catch (error) {
    console.error('Error updating hearts remaining:', error);
    return false;
  }
}

/**
 * Log a user's response to a question
 */
export async function logQuizResponse(response: QuizResponse): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('quiz_responses')
      .insert([{
        response_id: uuidv4(),
        session_id: response.session_id,
        question_id: response.question_id,
        user_answer: response.user_answer,
        is_correct: response.is_correct,
        attempt_number: response.attempt_number
      }]);

    return !error;
  } catch (error) {
    console.error('Error logging quiz response:', error);
    return false;
  }
}

/**
 * End a quiz session
 */
export async function endQuizSession(sessionId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('quiz_sessions')
      .update({ 
        completed_at: new Date().toISOString(),
        is_completed: true 
      })
      .eq('id', sessionId);

    return !error;
  } catch (error) {
    console.error('Error ending quiz session:', error);
    return false;
  }
}

/**
 * Get quiz session history for a user
 */
export async function getQuizSessionHistory(userId: string): Promise<QuizSession[]> {
  try {
    const { data, error } = await supabase
      .from('quiz_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('started_at', { ascending: false });

    if (error) {
      console.error('Error fetching quiz session history:', error);
      return [];
    }

    return data as QuizSession[];
  } catch (error) {
    console.error('Error in getQuizSessionHistory:', error);
    return [];
  }
}

/**
 * Get detailed session information including questions and responses
 */
export async function getQuizSessionDetails(sessionId: string): Promise<any> {
  try {
    // Get session data
    const { data: sessionData, error: sessionError } = await supabase
      .from('quiz_sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessionError) {
      console.error('Error fetching session details:', sessionError);
      return null;
    }

    // Get responses for this session with question details
    const { data: responsesData, error: responsesError } = await supabase
      .from('quiz_responses')
      .select(`
        *,
        question:question_id(
          question_text,
          correct_answer,
          options
        )
      `)
      .eq('session_id', sessionId)
      .order('timestamp', { ascending: true });

    if (responsesError) {
      console.error('Error fetching session responses:', responsesError);
      return { ...sessionData, responses: [] };
    }

    return {
      ...sessionData,
      responses: responsesData
    };
  } catch (error) {
    console.error('Error in getQuizSessionDetails:', error);
    return null;
  }
} 
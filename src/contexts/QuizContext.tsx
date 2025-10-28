import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { QuizQuestion } from '@/lib/openai';
import { 
  initializeQuizSession, 
  generateUniqueQuestion, 
  updateSessionScore, 
  updateHeartsRemaining,
  logQuizResponse,
  endQuizSession,
  getQuizSessionHistory,
  getQuizSessionDetails
} from '@/lib/quizService';
import { supabase } from '@/supabaseClient';

interface QuizContextType {
  sessionId: string | null;
  currentQuestion: QuizQuestion | null;
  score: number;
  heartsRemaining: number;
  loading: boolean;
  error: string | null;
  feedback: {
    show: boolean;
    correct: boolean;
    correctAnswer: string;
  };
  currentAttempt: number;
  quizCompleted: boolean;
  quizHistory: any[] | null;
  historyLoading: boolean;
  sessionDetails: any | null;
  detailsLoading: boolean;
  
  startQuiz: () => Promise<void>;
  submitAnswer: (answer: string) => Promise<void>;
  nextQuestion: () => Promise<void>;
  loadQuizHistory: () => Promise<void>;
  viewSessionDetails: (sessionId: string) => Promise<void>;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

interface QuizProviderProps {
  children: ReactNode;
}

export const QuizProvider = ({ children }: QuizProviderProps) => {
  // Quiz state
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null);
  const [score, setScore] = useState<number>(0);
  const [heartsRemaining, setHeartsRemaining] = useState<number>(3);
  const [currentAttempt, setCurrentAttempt] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState({
    show: false,
    correct: false,
    correctAnswer: ''
  });
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  
  // History state
  const [quizHistory, setQuizHistory] = useState<any[] | null>(null);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  const [sessionDetails, setSessionDetails] = useState<any | null>(null);
  const [detailsLoading, setDetailsLoading] = useState<boolean>(false);
  
  const { user } = useAuth();
  
  /**
   * Start a new quiz session
   */
  const startQuiz = useCallback(async () => {
    if (!user) {
      setError('You must be logged in to start a quiz');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      // Initialize a new quiz session
      const session = await initializeQuizSession(user.id);
      
      if (!session) {
        throw new Error('Failed to create quiz session');
      }
      
      setSessionId(session.id);
      setScore(session.current_score);
      setHeartsRemaining(session.hearts_remaining);
      setQuizCompleted(session.is_completed || false);
      
      // Load the first question
      await loadNextQuestion(user.id, (user.user_metadata?.age_group || 'elementary'));
    } catch (err) {
      console.error('Error starting quiz:', err);
      setError('Failed to start quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user]);
  
  /**
   * Load the next question
   */
  const loadNextQuestion = async (userId: string, ageGroup: string) => {
    setLoading(true);
    setCurrentAttempt(0);
    setFeedback({
      show: false,
      correct: false,
      correctAnswer: ''
    });
    
    try {
      if (!sessionId) {
        throw new Error('No active session ID');
      }
      
      const question = await generateUniqueQuestion(userId, ageGroup, sessionId);
      
      if (!question) {
        throw new Error('Failed to generate a unique question');
      }
      
      setCurrentQuestion(question);
    } catch (err) {
      console.error('Error getting next question:', err);
      setError('Failed to load the next question. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Submit an answer to the current question
   */
  const submitAnswer = useCallback(async (answer: string) => {
    if (!currentQuestion || !sessionId || loading) {
      return;
    }
    
    setLoading(true);
    
    const isCorrect = answer === currentQuestion.correct_answer;
    
    // Log the response
    await logQuizResponse({
      session_id: sessionId,
      question_id: currentQuestion.question_id!,
      user_answer: answer,
      is_correct: isCorrect,
      attempt_number: currentAttempt + 1
    });
    
    if (isCorrect) {
      // Award points based on attempt number
      const pointsToAward = currentAttempt === 0 ? 10 : 5;
      await updateSessionScore(sessionId, pointsToAward);
      setScore(prevScore => prevScore + pointsToAward);
      
      // Show positive feedback
      setFeedback({
        show: true,
        correct: true,
        correctAnswer: currentQuestion.correct_answer
      });
    } else {
      // Incorrect answer handling
      if (currentAttempt === 0) {
        // First attempt failed, reduce hearts by 1 and allow second attempt
        const newHeartsRemaining = heartsRemaining - 1;
        await updateHeartsRemaining(sessionId, newHeartsRemaining);
        setHeartsRemaining(newHeartsRemaining);
        setCurrentAttempt(1);
        
        // Show feedback for first attempt
        setFeedback({
          show: true,
          correct: false,
          correctAnswer: ''
        });
        
        // Check if quiz should end due to no more hearts
        if (newHeartsRemaining <= 0) {
          await endQuizSession(sessionId);
          setQuizCompleted(true);
        }
      } else {
        // Second attempt failed, reveal answer and proceed to next question
        setFeedback({
          show: true,
          correct: false,
          correctAnswer: currentQuestion.correct_answer
        });
        
        // Check if quiz should end due to no more hearts
        if (heartsRemaining <= 0) {
          await endQuizSession(sessionId);
          setQuizCompleted(true);
        }
      }
    }
    
    setLoading(false);
  }, [currentQuestion, sessionId, loading, currentAttempt, heartsRemaining]);
  
  /**
   * Move to the next question
   */
  const nextQuestion = useCallback(async () => {
    if (!user || !sessionId) {
      return;
    }
    
    // If quiz is completed, do nothing
    if (quizCompleted) {
      return;
    }
    
    // If out of hearts, end the quiz
    if (heartsRemaining <= 0) {
      await endQuizSession(sessionId);
      setQuizCompleted(true);
      return;
    }
    
    // Load the next question
    await loadNextQuestion(user.id, (user.user_metadata?.age_group || 'elementary'));
  }, [user, sessionId, quizCompleted, heartsRemaining]);
  
  /**
   * Load the user's quiz history
   */
  const loadQuizHistory = useCallback(async () => {
    if (!user) {
      setError('You must be logged in to view quiz history');
      return;
    }
    
    setHistoryLoading(true);
    
    try {
      const history = await getQuizSessionHistory(user.id);
      setQuizHistory(history);
    } catch (err) {
      console.error('Error loading quiz history:', err);
      setError('Failed to load quiz history');
    } finally {
      setHistoryLoading(false);
    }
  }, [user]);
  
  /**
   * View details of a specific quiz session
   */
  const viewSessionDetails = useCallback(async (sessionId: string) => {
    setDetailsLoading(true);
    
    try {
      const details = await getQuizSessionDetails(sessionId);
      setSessionDetails(details);
    } catch (err) {
      console.error('Error loading session details:', err);
      setError('Failed to load session details');
    } finally {
      setDetailsLoading(false);
    }
  }, []);
  
  const value = {
    sessionId,
    currentQuestion,
    score,
    heartsRemaining,
    loading,
    error,
    feedback,
    currentAttempt,
    quizCompleted,
    quizHistory,
    historyLoading,
    sessionDetails,
    detailsLoading,
    
    startQuiz,
    submitAnswer,
    nextQuestion,
    loadQuizHistory,
    viewSessionDetails
  };
  
  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
};

export const useQuiz = (): QuizContextType => {
  const context = useContext(QuizContext);
  
  if (context === undefined) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  
  return context;
}; 
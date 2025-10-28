import React, { useEffect, useState } from 'react';
import { useQuiz } from '@/contexts/QuizContext';
import { Star, ArrowRight, AlertTriangle, Hourglass, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/supabaseClient';

// Define the Quiz Session type
interface QuizSession {
  id: string;
  user_id: string;
  quiz_id: string;
  total_questions: number;
  correct_answers: number;
  current_score: number;
  performance: string;
  completed_at: string;
  attempts_remaining: number;
  last_attempt_failed_at: string | null;
}

const QuizSummary: React.FC = () => {
  const { summary, resetQuiz, dailyAttemptsRemaining, attemptsLimitReached, resetDailyAttempts } = useQuiz();
  const { user } = useAuth();
  const [quizHistory, setQuizHistory] = useState<QuizSession[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Only fetch history if user is logged in
    if (user) {
      fetchQuizHistory();
    }
  }, [user]);

  const fetchQuizHistory = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('quiz_sessions')
        .select('*')
        .eq('user_id', user?.id)
        .eq('is_completed', true)
        .order('completed_at', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Error fetching quiz history:', error);
        throw error;
      }

      setQuizHistory(data || []);
    } catch (err) {
      console.error('Failed to load quiz history:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!summary) {
    return <div>No summary available</div>;
  }

  return (
    <div className="bg-white/90 rounded-xl shadow-lg p-6 max-w-2xl mx-auto">
      {/* Summary heading */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-[#4285F4] mb-2">Quiz Summary</h2>
        <div className="flex justify-center">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-8 w-8 ${
                star <= Math.round((summary.score / (summary.totalQuestions * 10)) * 5)
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Results card */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 mb-6 border border-blue-100">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 bg-white rounded-lg shadow-sm">
            <h3 className="text-sm font-medium text-gray-500">Total Questions</h3>
            <p className="text-2xl font-bold text-[#5F6368]">{summary.totalQuestions}</p>
          </div>
          <div className="text-center p-3 bg-white rounded-lg shadow-sm">
            <h3 className="text-sm font-medium text-gray-500">Correct Answers</h3>
            <p className="text-2xl font-bold text-[#4285F4]">{summary.correctAnswers}</p>
          </div>
          <div className="text-center p-3 bg-white rounded-lg shadow-sm">
            <h3 className="text-sm font-medium text-gray-500">Total Score</h3>
            <p className="text-2xl font-bold text-[#0F9D58]">{summary.score}</p>
          </div>
          <div className="text-center p-3 bg-white rounded-lg shadow-sm">
            <h3 className="text-sm font-medium text-gray-500">Daily Attempts Left</h3>
            <p className="text-2xl font-bold text-[#DB4437]">{dailyAttemptsRemaining}</p>
          </div>
        </div>

        {/* Scoring explanation */}
        <div className="bg-white p-4 rounded-lg shadow-sm mb-4">
          <h3 className="font-medium text-gray-700 mb-1">Scoring System</h3>
          <ul className="list-disc pl-5 text-sm text-gray-600">
            <li>First correct attempt: <span className="font-semibold text-green-600">10 points</span></li>
            <li>Second correct attempt: <span className="font-semibold text-yellow-600">5 points</span></li>
            <li>Third or later correct attempt: <span className="font-semibold text-red-600">0 points</span></li>
          </ul>
        </div>

        {/* Performance message */}
        <div className="bg-white p-4 rounded-lg shadow-sm mb-4">
          <h3 className="font-medium text-gray-700 mb-1">Performance</h3>
          <p className="text-lg text-[#4285F4]">{summary.performance}</p>
        </div>

        {/* Attempts limit warning if needed */}
        {attemptsLimitReached && (
          <div className="bg-orange-100 p-4 rounded-lg border border-orange-300 mb-4 flex items-start">
            <AlertTriangle className="text-orange-500 mr-2 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-medium text-orange-700">Daily Attempts Limit Reached</h4>
              <p className="text-sm text-orange-600">
                You've used all your attempts for today. Try again tomorrow or use the reset button below.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        {/* Continue quiz button (not shown if attempts limit is reached) */}
        {!attemptsLimitReached && (
          <button
            onClick={resetQuiz}
            className="flex-1 bg-[#4285F4] hover:bg-[#3367D6] text-white py-3 px-6 rounded-lg font-medium flex items-center justify-center"
          >
            Continue with New Questions
            <ArrowRight className="ml-2 h-5 w-5" />
          </button>
        )}
        
        {/* Reset attempts button */}
        <button
          onClick={resetDailyAttempts}
          className="flex-1 bg-[#34A853] hover:bg-[#2E8B57] text-white py-3 px-6 rounded-lg font-medium flex items-center justify-center"
        >
          <RefreshCw className="mr-2 h-5 w-5" />
          Reset Daily Attempts
        </button>
      </div>

      {user && quizHistory.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl font-bold text-gray-700 mb-4">Your Quiz History</h3>
          <div className="space-y-3">
            {quizHistory.map((session) => (
              <div key={session.id} className="bg-white border border-gray-200 rounded-lg p-4 flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-800">
                    Score: {session.current_score} ({session.correct_answers}/{session.total_questions} correct)
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(session.completed_at).toLocaleString()}
                  </p>
                  {session.attempts_remaining !== undefined && (
                    <p className="text-xs text-blue-600">
                      Attempts remaining: {session.attempts_remaining}
                    </p>
                  )}
                  {session.last_attempt_failed_at && (
                    <div className="flex items-center text-xs text-orange-500 mt-1">
                      <Hourglass className="h-3 w-3 mr-1" />
                      Last failed: {new Date(session.last_attempt_failed_at).toLocaleString()}
                    </div>
                  )}
                </div>
                <span className={`px-2 py-1 rounded text-sm ${
                  session.performance.includes('Great') 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {session.performance}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-center text-sm text-gray-500 mt-8">
        Your quiz progress is {user ? 'saved to your account' : 'stored locally'}.
        {!user && 'Log in to track your progress across devices.'}
      </p>
    </div>
  );
};

export default QuizSummary; 
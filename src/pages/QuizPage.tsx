import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { QuizProvider, useQuiz } from "@/contexts/QuizContext";
import QuizQuestion from "@/components/QuizQuestion";
import QuizHistory from "@/components/QuizHistory";
import { useAuth } from "@/context/AuthContext";

const QuizContent: React.FC = () => {
  const {
    sessionId,
    currentQuestion,
    score,
    loading,
    error,
    quizCompleted,
    startQuiz,
    heartsRemaining
  } = useQuiz();
  const { user } = useAuth();
  const [showHistory, setShowHistory] = useState(false);

  // Handle starting a new quiz
  const handleStartQuiz = () => {
    startQuiz();
    setShowHistory(false);
  };

  // Toggle between quiz and history view
  const toggleHistory = () => {
    setShowHistory(prev => !prev);
  };

  // Display error state
  if (error) {
    return (
      <div className="bg-red-100 text-red-700 p-6 rounded-lg text-center flex flex-col items-center">
        <h3 className="text-xl font-bold mb-2">Oops! Something went wrong</h3>
        <p className="mb-4">{error}</p>
        <button
          onClick={handleStartQuiz}
          className="mt-4 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Display loading state
  if (loading && !currentQuestion && !showHistory) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-lg">Loading quiz...</p>
        </div>
      </div>
    );
  }

  // Quiz completed state
  if (quizCompleted) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Quiz Completed!</h2>
        <p className="text-lg mb-6">Your final score: <span className="text-blue-600 font-bold">{score}</span> points</p>
        {heartsRemaining <= 0 && (
          <div className="bg-orange-100 text-orange-800 p-4 rounded-lg mb-6">
            <p className="font-medium">You've used all your hearts!</p>
            <p>Let's try again tomorrow!</p>
          </div>
        )}
        <div className="flex flex-col md:flex-row justify-center gap-4 mt-4">
          <button
            onClick={handleStartQuiz}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            Start New Quiz
          </button>
          <button
            onClick={toggleHistory}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg font-medium"
          >
            View Quiz History
          </button>
        </div>
      </div>
    );
  }

  // History view
  if (showHistory) {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Quiz History</h2>
          <button
            onClick={toggleHistory}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
          >
            Back to Quiz
          </button>
        </div>
        <QuizHistory />
      </div>
    );
  }

  // Initial state - no active quiz
  if (!sessionId && !currentQuestion) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Welcome to the Quiz!</h2>
        <p className="text-lg mb-6">Test your knowledge with multiple-choice questions</p>
        <div className="bg-blue-50 p-4 rounded-lg mb-6 text-left">
          <h3 className="font-bold text-blue-700 mb-2">How it works:</h3>
          <ul className="list-disc pl-5 space-y-1 text-blue-800">
            <li>You have 3 hearts (attempts) for the quiz</li>
            <li>First attempt success: +10 points</li>
            <li>Second attempt success: +5 points</li>
            <li>Incorrect answers cost you a heart</li>
            <li>The quiz ends when you run out of hearts</li>
          </ul>
        </div>
        <div className="flex flex-col md:flex-row justify-center gap-4">
          <button
            onClick={handleStartQuiz}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            Start Quiz
          </button>
          {user && (
            <button
              onClick={toggleHistory}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg font-medium"
            >
              View History
            </button>
          )}
        </div>
      </div>
    );
  }

  // Active quiz - show current question
  return (
    <div>
      {/* Score display */}
      <div className="bg-white rounded-lg shadow p-4 mb-6 flex justify-between items-center">
        <div>
          <span className="text-gray-600">Current Score:</span>
          <span className="ml-2 text-2xl font-bold text-blue-600">{score}</span>
        </div>
        {user && (
          <button
            onClick={toggleHistory}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View History
          </button>
        )}
      </div>
      
      {/* Question card */}
      <QuizQuestion />
    </div>
  );
};

const QuizPage: React.FC = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <QuizProvider>
      <div className="min-h-screen bg-gradient-to-r from-orange-100 to-yellow-100 p-4 page-transition flex flex-col">
        <button
          onClick={handleGoBack}
          className="absolute top-4 left-4 p-3 rounded-full bg-gradient-to-r from-[#4285F4] to-[#34A853] 
            shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 
            group z-10"
          aria-label="Go back"
        >
          <ChevronLeft
            size={28}
            className="text-white group-hover:translate-x-[-4px] transition-transform"
          />
        </button>

        <div className="max-w-4xl mx-auto mt-16 w-full flex-1 flex flex-col">
          <div className="animated-animal mb-4 flex justify-center">
            <img
              src="/placeholder.svg"
              alt="Animated Animal"
              className="w-28 h-28 hover:scale-110 transition-transform"
            />
          </div>
          <h1 className="text-4xl font-bold mb-8 font-roboto text-center drop-shadow-[0_2px_2px_rgba(0,0,0,0.3)]">
            <span className="bg-gradient-to-r from-[#4285F4] to-[#34A853] text-white px-8 py-4 rounded-full inline-block transform rotate-2">
              Fun Quiz Time! 🎮🧠
            </span>
          </h1>

          <div className="bg-white/60 backdrop-blur-sm rounded-3xl border-4 border-[#FBBC05]/30 flex-1 overflow-hidden flex flex-col shadow-xl p-6">
            <QuizContent />
          </div>
        </div>
      </div>
    </QuizProvider>
  );
};

export default QuizPage;

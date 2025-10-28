import React, { useEffect } from 'react';
import { useQuiz } from '@/contexts/QuizContext';
import Lottie from 'lottie-react';
import thinkingAnimation from '@/assets/lottie/thinking.json';
import { AlertTriangle, RefreshCw, ChevronLeft, Award, Clock } from 'lucide-react';

const QuestionCard: React.FC = () => {
  const { 
    currentQuestion, 
    submitAnswer, 
    loading, 
    feedback,
    nextQuestion,
    currentAttempts,
    dailyAttemptsRemaining,
    attemptsLimitReached,
    resetDailyAttempts,
    hasPreviousQuestion,
    previousQuestion
  } = useQuiz();

  // Add debugging for component rendering
  useEffect(() => {
    console.log('QuestionCard rendered', { 
      hasCurrentQuestion: !!currentQuestion,
      loading,
      feedbackShowing: feedback.show,
      currentAttempts,
      dailyAttemptsRemaining,
      attemptsLimitReached,
      hasPreviousQuestion
    });
  }, [currentQuestion, loading, feedback.show, currentAttempts, dailyAttemptsRemaining, attemptsLimitReached, hasPreviousQuestion]);

  // If attempts limit is reached, show the "Try again tomorrow" message
  if (attemptsLimitReached) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white/80 rounded-xl shadow-lg">
        <AlertTriangle className="w-20 h-20 text-orange-500 mb-4" />
        <h2 className="text-3xl font-bold text-red-600 mb-2">Attempts Limit Reached</h2>
        <p className="text-xl text-center mb-6">
          You've used all your attempts for today. Please try again tomorrow when your attempts reset.
        </p>
        <button
          onClick={resetDailyAttempts}
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-lg
            flex items-center gap-2 hover:from-blue-600 hover:to-purple-600 transition-all hover:shadow-lg"
        >
          <RefreshCw className="w-5 h-5" />
          Reset Attempts Manually
        </button>
        <p className="text-sm text-gray-500 mt-4">
          Your attempts will automatically reset after 24 hours.
        </p>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <div className="w-64 h-64">
          <Lottie 
            animationData={thinkingAnimation}
            loop={true}
            className="w-full h-full"
          />
        </div>
        <p className="text-2xl font-bold mt-4">Loading your next brain teaser...</p>
      </div>
    );
  }

  const handleAnswer = (answer: string) => {
    console.log('Answer clicked:', answer);
    submitAnswer(answer);
  };

  // Calculate the current attempt number to display (1-based)
  const displayAttemptNumber = currentAttempts + 1;

  // Determine the width of the progress bar based on current attempt
  const attemptProgressWidth = `${(currentAttempts / 3) * 100}%`;

  return (
    <div className="p-6 rounded-xl bg-white/80 shadow-lg">
      {/* Navigation */}
      {hasPreviousQuestion && (
        <button 
          onClick={previousQuestion}
          disabled={loading || feedback.show}
          className="mb-4 flex items-center text-blue-600 hover:text-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-5 h-5 mr-1" />
          Previous Question
        </button>
      )}
      
      {/* Question */}
      <h2 className="text-2xl font-bold mb-6 text-[#4285F4]">{currentQuestion.question}</h2>
      
      {/* Attempts Tracking Section */}
      <div className="mb-6">
        {/* Current question attempt progress */}
        <div className="mb-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium text-gray-700">
              Question Attempt: {displayAttemptNumber} of 3
            </span>
            <span className="text-xs text-gray-500">
              {currentAttempts === 0 ? "+10 points if correct" : 
              currentAttempts === 1 ? "+5 points if correct" : 
              "+0 points if correct"}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className={`h-2.5 rounded-full ${
                currentAttempts === 0 ? "bg-green-500" : 
                currentAttempts === 1 ? "bg-yellow-500" : 
                "bg-red-500"
              }`} 
              style={{ width: attemptProgressWidth }}
            ></div>
          </div>
        </div>
        
        {/* Daily attempts remaining */}
        <div className="bg-blue-50 p-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center">
            <Clock className="w-5 h-5 text-blue-600 mr-2" />
            <span className="font-medium text-blue-800">
              Daily Attempts Remaining: {dailyAttemptsRemaining}
            </span>
          </div>
          {dailyAttemptsRemaining <= 3 && (
            <span className="text-xs py-0.5 px-2 bg-orange-100 text-orange-700 rounded-full">
              Running low!
            </span>
          )}
        </div>
      </div>
      
      {/* Feedback message */}
      {feedback.show && (
        <div className={`p-4 mb-6 rounded-lg text-white font-medium text-xl
          ${feedback.correct ? 'bg-green-500' : 'bg-orange-500'}`}
        >
          {feedback.correct ? (
            <div className="flex items-center">
              <Award className="w-6 h-6 mr-2" />
              <div>
                <div>That's correct! 🎉</div>
                <div className="text-sm mt-1">
                  {currentAttempts === 0 ? '+10 points' : 
                  currentAttempts === 1 ? '+5 points' : 
                  '+0 points'}
                </div>
              </div>
            </div>
          ) : (
            <>Oops! The correct answer is: {feedback.correctAnswer}</>
          )}
        </div>
      )}
      
      {/* Points information */}
      {!feedback.show && (
        <div className="p-3 mb-4 bg-yellow-50 rounded-lg text-sm border border-yellow-100">
          <div className="font-medium text-yellow-800 mb-1">Scoring System:</div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="bg-green-100 p-2 rounded text-green-800 text-center">
              First attempt: <strong>+10 points</strong>
            </div>
            <div className="bg-yellow-100 p-2 rounded text-yellow-800 text-center">
              Second attempt: <strong>+5 points</strong>
            </div>
            <div className="bg-red-100 p-2 rounded text-red-800 text-center">
              Third attempt: <strong>+0 points</strong>
            </div>
          </div>
        </div>
      )}
      
      {/* Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {currentQuestion.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswer(option)}
            disabled={loading || feedback.show}
            className={`
              p-4 rounded-lg text-left flex items-center transition-all z-10 cursor-pointer
              ${!feedback.show ? 'bg-[#F1F3F4] hover:bg-[#E8F0FE] hover:shadow-md' : ''}
              ${feedback.show && option === feedback.correctAnswer 
                ? 'bg-green-100 border-2 border-green-500' 
                : ''}
              ${loading || feedback.show ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105'}
            `}
            style={{ pointerEvents: loading || feedback.show ? 'none' : 'auto' }}
          >
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#4285F4] text-white flex items-center justify-center mr-3">
              {String.fromCharCode(65 + index)}
            </span>
            <span className="text-lg">{option}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuestionCard; 
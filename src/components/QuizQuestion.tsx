import React, { useState, useEffect } from 'react';
import { useQuiz } from '@/contexts/QuizContext';
import { Heart, AlertTriangle, Award } from 'lucide-react';

const QuizQuestion: React.FC = () => {
  const {
    currentQuestion,
    submitAnswer,
    heartsRemaining,
    loading,
    feedback,
    currentAttempt,
    nextQuestion
  } = useQuiz();

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showNextButton, setShowNextButton] = useState<boolean>(false);

  // Reset selected option when question changes
  useEffect(() => {
    setSelectedOption(null);
    setShowNextButton(false);
  }, [currentQuestion]);

  // Show next button after feedback is displayed
  useEffect(() => {
    if (feedback.show) {
      // If correct or second attempt, show next button
      if (feedback.correct || currentAttempt > 0) {
        setShowNextButton(true);
      }
    }
  }, [feedback, currentAttempt]);

  const handleOptionClick = (option: string) => {
    if (loading || feedback.show) return;
    
    setSelectedOption(option);
    submitAnswer(option);
  };

  const handleNextQuestion = () => {
    if (loading) return;
    nextQuestion();
  };

  if (!currentQuestion) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Hearts display */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center">
          {Array.from({ length: 3 }).map((_, index) => (
            <Heart
              key={index}
              size={24}
              className={`${
                index < heartsRemaining
                  ? 'text-red-500 fill-red-500'
                  : 'text-gray-300'
              } mr-1`}
            />
          ))}
          <span className="text-sm font-medium ml-2">
            {heartsRemaining} heart{heartsRemaining !== 1 ? 's' : ''} remaining
          </span>
        </div>
        <div className="bg-blue-50 px-3 py-1 rounded-full text-sm font-medium text-blue-700">
          {currentAttempt === 0 ? '1st attempt' : '2nd attempt'}
        </div>
      </div>

      {/* Question */}
      <h3 className="text-xl font-bold mb-6 text-gray-800">{currentQuestion.question_text}</h3>

      {/* Feedback message */}
      {feedback.show && (
        <div
          className={`p-4 mb-6 rounded-lg ${
            feedback.correct ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
          }`}
        >
          {feedback.correct ? (
            <div className="flex items-center">
              <Award className="w-5 h-5 mr-2" />
              <span className="font-medium">
                Correct! {currentAttempt === 0 ? '+10 points' : '+5 points'}
              </span>
            </div>
          ) : (
            <div className="flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              <span className="font-medium">
                {feedback.correctAnswer 
                  ? `Incorrect. The correct answer is: ${feedback.correctAnswer}` 
                  : 'Incorrect. Try again!'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Options */}
      <div className="grid grid-cols-1 gap-3 mb-6">
        {currentQuestion.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleOptionClick(option)}
            disabled={loading || feedback.show}
            className={`p-4 text-left rounded-lg border transition-all ${
              selectedOption === option
                ? feedback.show && option === currentQuestion.correct_answer
                  ? 'bg-green-100 border-green-500'
                  : feedback.show
                  ? 'bg-red-100 border-red-500'
                  : 'bg-blue-100 border-blue-500'
                : 'border-gray-200 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center">
              <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-800 mr-3">
                {String.fromCharCode(65 + index)}
              </span>
              <span>{option}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Next question button */}
      {showNextButton && (
        <div className="flex justify-center">
          <button
            onClick={handleNextQuestion}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Next Question
          </button>
        </div>
      )}

      {/* Points information */}
      <div className="mt-6 p-3 bg-gray-50 rounded-lg text-sm">
        <p className="text-gray-600 mb-2">Scoring:</p>
        <div className="flex justify-around">
          <span className={`${currentAttempt === 0 ? 'font-bold text-blue-700' : ''}`}>
            1st attempt: 10 points
          </span>
          <span className={`${currentAttempt === 1 ? 'font-bold text-blue-700' : ''}`}>
            2nd attempt: 5 points
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuizQuestion; 
import React from 'react';
import { useQuiz } from '@/contexts/QuizContext';
import { Trophy, RefreshCw, Calendar, Clock, AlertTriangle } from 'lucide-react';

const Scoreboard: React.FC = () => {
  const { 
    score, 
    completeQuiz, 
    dailyAttemptsRemaining, 
    resetDailyAttempts,
    currentAttempts
  } = useQuiz();

  // Format current date for display
  const today = new Date();
  const dateString = today.toLocaleDateString('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  });

  return (
    <div className="bg-white/90 p-4 rounded-xl shadow-md mb-6">
      {/* Top section with score and finish button */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <div className="bg-yellow-100 p-3 rounded-full mr-3">
            <Trophy className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-700">Current Score</h3>
            <p className="text-3xl font-bold text-[#4285F4]">{score}</p>
          </div>
        </div>
        
        <button
          onClick={completeQuiz}
          className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-4 py-2 rounded-lg
            hover:from-purple-600 hover:to-indigo-600 transition-all hover:shadow-md"
        >
          End & View Summary
        </button>
      </div>
      
      {/* Divider */}
      <div className="border-t border-gray-200 my-3"></div>
      
      {/* Attempts information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Daily attempts info */}
        <div className="bg-blue-50 p-3 rounded-lg">
          <div className="flex items-center mb-2">
            <Calendar className="h-5 w-5 text-blue-600 mr-2" />
            <h4 className="font-medium text-blue-800">Daily Attempts</h4>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-blue-700">{dateString}</p>
              <div className="flex items-center mt-1">
                <span className="text-xl font-bold text-blue-800">{dailyAttemptsRemaining}</span>
                <span className="text-sm text-blue-600 ml-1">remaining</span>
              </div>
            </div>
            
            <button
              onClick={resetDailyAttempts}
              className="flex items-center gap-1 bg-blue-200 text-blue-700 px-3 py-1 rounded-lg
                hover:bg-blue-300 transition-all"
            >
              <RefreshCw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>
        
        {/* Current question attempts */}
        <div className="bg-purple-50 p-3 rounded-lg">
          <div className="flex items-center mb-2">
            <Clock className="h-5 w-5 text-purple-600 mr-2" />
            <h4 className="font-medium text-purple-800">Current Question</h4>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-purple-700">Attempt</p>
              <p className="text-xl font-bold text-purple-800">
                {currentAttempts + 1}<span className="text-sm font-normal"> of 3</span>
              </p>
            </div>
            
            <div className="text-right">
              <p className="text-sm text-purple-700">Points if correct</p>
              <p className={`text-xl font-bold ${
                currentAttempts === 0 ? "text-green-600" : 
                currentAttempts === 1 ? "text-yellow-600" : 
                "text-red-600"
              }`}>
                {currentAttempts === 0 ? "+10" : currentAttempts === 1 ? "+5" : "+0"}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Warning if attempts are running low */}
      {dailyAttemptsRemaining <= 3 && (
        <div className="mt-4 bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-start">
          <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5 mr-2 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-orange-700">
              Your daily attempts are running low!
            </p>
            <p className="text-xs text-orange-600">
              Attempts reset at midnight or you can use the reset button above.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Scoreboard; 
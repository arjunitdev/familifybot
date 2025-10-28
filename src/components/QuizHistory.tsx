import React, { useEffect, useState } from 'react';
import { useQuiz } from '@/contexts/QuizContext';
import { CalendarIcon, Clock, Award, ChevronDown, ChevronUp } from 'lucide-react';

const QuizHistory: React.FC = () => {
  const { quizHistory, historyLoading, loadQuizHistory, viewSessionDetails, sessionDetails, detailsLoading } = useQuiz();
  const [expandedSession, setExpandedSession] = useState<string | null>(null);

  useEffect(() => {
    loadQuizHistory();
  }, [loadQuizHistory]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const handleSessionClick = (sessionId: string) => {
    if (expandedSession === sessionId) {
      setExpandedSession(null);
    } else {
      setExpandedSession(sessionId);
      viewSessionDetails(sessionId);
    }
  };

  if (historyLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!quizHistory || quizHistory.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 text-center">
        <p className="text-gray-600">You haven't taken any quizzes yet.</p>
        <p className="text-gray-600 mt-2">Start a quiz to see your history here!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold mb-4">Your Quiz History</h2>
      
      {quizHistory.map((session) => (
        <div key={session.session_id} className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div 
            className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => handleSessionClick(session.session_id)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-100 p-3 rounded-full">
                  <Award size={24} className="text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Quiz Session</h3>
                  <div className="flex items-center text-gray-600 text-sm">
                    <CalendarIcon size={14} className="mr-1" />
                    {formatDate(session.started_at)}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">{session.score}</div>
                  <div className="text-sm text-gray-600">points</div>
                </div>
                {expandedSession === session.session_id ? 
                  <ChevronUp size={20} /> : 
                  <ChevronDown size={20} />
                }
              </div>
            </div>
          </div>
          
          {expandedSession === session.session_id && (
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              {detailsLoading ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                </div>
              ) : sessionDetails ? (
                <div>
                  <div className="flex justify-between mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Started</p>
                      <p className="font-medium">{formatDate(sessionDetails.started_at)}</p>
                    </div>
                    {sessionDetails.ended_at && (
                      <div>
                        <p className="text-sm text-gray-600">Ended</p>
                        <p className="font-medium">{formatDate(sessionDetails.ended_at)}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-gray-600">Score</p>
                      <p className="font-bold text-blue-600">{sessionDetails.score} points</p>
                    </div>
                  </div>
                  
                  <h4 className="font-bold text-gray-700 mb-2">Questions & Answers</h4>
                  
                  {sessionDetails.responses && sessionDetails.responses.length > 0 ? (
                    <div className="space-y-3">
                      {sessionDetails.responses.map((response: any, index: number) => (
                        <div key={index} className="p-3 bg-white rounded border border-gray-200">
                          <div className="flex items-start">
                            <div className={`rounded-full w-6 h-6 flex items-center justify-center mr-2 ${
                              response.is_correct ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium">{response.question?.question_text}</p>
                              <div className="mt-2 text-sm">
                                <p>
                                  <span className="text-gray-600">Your answer:</span>{' '}
                                  <span className={response.is_correct ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                                    {response.user_answer}
                                  </span>
                                </p>
                                {!response.is_correct && (
                                  <p>
                                    <span className="text-gray-600">Correct answer:</span>{' '}
                                    <span className="text-green-600 font-medium">{response.question?.correct_answer}</span>
                                  </p>
                                )}
                                <p className="mt-1">
                                  <span className="text-gray-600">Attempt:</span>{' '}
                                  <span>{response.attempt_number}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600 italic">No question data available</p>
                  )}
                </div>
              ) : (
                <p className="text-gray-600 italic">Session details not available</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default QuizHistory; 
import React from 'react';
import { useQuiz } from '@/contexts/QuizContext';

const DatabaseSetup: React.FC = () => {
  const { createQuizSessionsTable, createTableStatus, setShowCreateTable } = useQuiz();
  
  const sqlScript = `
CREATE TABLE public.quiz_sessions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id text NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  session_id text,
  current_score integer NOT NULL DEFAULT 0,
  total_questions integer,
  correct_answers integer,
  performance text,
  started_at timestamptz NOT NULL,
  completed_at timestamptz,
  is_completed boolean NOT NULL DEFAULT false,
  last_activity timestamptz,
  attempts_remaining integer DEFAULT 10,
  last_attempt_failed_at timestamptz,
  attempts_per_question jsonb DEFAULT '{}'::jsonb
);

-- Enable Row Level Security
ALTER TABLE public.quiz_sessions ENABLE ROW LEVEL SECURITY;

-- Add RLS policies
CREATE POLICY "Users can view their own quiz records"
ON public.quiz_sessions
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own quiz records"
ON public.quiz_sessions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own quiz records"
ON public.quiz_sessions
FOR UPDATE
USING (auth.uid() = user_id);
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sqlScript);
    alert("SQL copied to clipboard!");
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Database Setup Required</h2>
        <p className="mb-4">
          To save your quiz scores and track your attempts, you need to create a <code>quiz_sessions</code> table 
          in your Supabase database. Follow these steps:
        </p>
        
        <ol className="list-decimal ml-6 mb-4 space-y-2">
          <li>Log into your <a href="https://app.supabase.com" target="_blank" className="text-blue-600 underline" rel="noopener noreferrer">Supabase dashboard</a></li>
          <li>Go to your project</li>
          <li>Click on "SQL Editor" in the left sidebar</li>
          <li>Create a new query and paste the SQL below</li>
          <li>Run the SQL to create the table and security policies</li>
        </ol>
        
        <div className="bg-gray-100 p-4 rounded-md mb-4 overflow-x-auto">
          <pre className="text-sm">{sqlScript}</pre>
        </div>
        
        <div className="flex justify-between mb-4">
          <button 
            onClick={copyToClipboard}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            Copy SQL
          </button>
          
          <button 
            onClick={() => createQuizSessionsTable()}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
          >
            Check Table
          </button>
        </div>
        
        {createTableStatus && (
          <div className="mb-4 p-3 bg-yellow-100 border border-yellow-300 rounded">
            <p>{createTableStatus}</p>
          </div>
        )}
        
        <div className="mt-6 pt-4 border-t border-gray-200">
          <h3 className="font-bold mb-2">What this database stores:</h3>
          <ul className="list-disc ml-6 space-y-1 text-sm">
            <li>Your quiz progress and scores</li>
            <li>Number of attempts used per question</li>
            <li>Daily attempts limit tracking</li>
            <li>Performance metrics and history</li>
          </ul>
          
          <p className="mt-4 text-sm text-gray-600">
            All data is secured with Row Level Security (RLS) to ensure only you can access your quiz data.
          </p>
        </div>
        
        <div className="flex justify-end mt-6">
          <button 
            onClick={() => setShowCreateTable(false)}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
          >
            Skip & Continue Without Database
          </button>
        </div>
      </div>
    </div>
  );
};

export default DatabaseSetup;

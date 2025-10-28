import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Sidebar } from './ui/sidebar';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">Welcome, {user?.email || 'User'}</h1>
        {/* Add your dashboard content here */}
      </main>
    </div>
  );
};

export default Dashboard; 
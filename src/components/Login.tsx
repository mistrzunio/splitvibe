import React from 'react';
import { useAuth } from '../hooks/useAuth';

export const Login: React.FC = () => {
  const { login, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-lg font-medium text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-emerald-600">SplitVibe</h1>
          <p className="mt-2 text-gray-500 text-sm">Track and share expenses with friends seamlessly.</p>
        </div>
        
        <button
          onClick={login}
          className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors"
        >
          Login with Google
        </button>
      </div>
    </div>
  );
};

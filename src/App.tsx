import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { GroupDetail } from './components/GroupDetail';

function App() {
  const { user, loading } = useAuth();
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-emerald-600 animate-pulse font-bold text-2xl">SplitVibe</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-xl">
      {selectedGroupId ? (
        <GroupDetail 
          groupId={selectedGroupId} 
          onBack={() => setSelectedGroupId(null)} 
        />
      ) : (
        <Dashboard onSelectGroup={(id) => setSelectedGroupId(id)} />
      )}
    </div>
  );
}

export default App;

import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useGroups } from '../hooks/useGroups';

interface DashboardProps {
  onSelectGroup: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onSelectGroup }) => {
  const { user, logout } = useAuth();
  const { groups, loading, createGroup } = useGroups();
  const [newGroupName, setNewGroupName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    
    setIsCreating(true);
    try {
      await createGroup(newGroupName);
      setNewGroupName('');
    } catch (err) {
      console.error("Failed to create group", err);
    } finally {
      setIsCreating(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading groups...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-4 py-4 flex items-center justify-between sticky top-0 z-10">
        <h1 className="text-xl font-bold text-emerald-600">SplitVibe</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600 hidden sm:block">{user?.displayName}</span>
          <button 
            onClick={logout}
            className="text-xs font-medium text-gray-400 hover:text-gray-600 px-2 py-1 rounded"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-6">
        {/* Create Group Form */}
        <section className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wider">Start a new group</h2>
          <form onSubmit={handleCreateGroup} className="flex gap-2">
            <input
              type="text"
              placeholder="Group Name"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
            <button
              type="submit"
              disabled={isCreating || !newGroupName.trim()}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {isCreating ? '...' : 'Create Group'}
            </button>
          </form>
        </section>

        {/* Groups List */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wider px-1">Your Groups</h2>
          {groups.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-xl border border-dashed border-gray-200 text-gray-400 italic">
              No groups yet. Create one above!
            </div>
          ) : (
            groups.map((group) => (
              <button
                key={group.id}
                onClick={() => onSelectGroup(group.id)}
                className="w-full text-left bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:border-emerald-500/30 transition-all group"
              >
                <div>
                  <h3 className="font-semibold text-gray-800">{group.name}</h3>
                  <p className="text-xs text-gray-400 mt-1">{group.members.length} members</p>
                </div>
                <div className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRightIcon />
                </div>
              </button>
            ))
          )}
        </section>
      </main>
    </div>
  );
};

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
  </svg>
);

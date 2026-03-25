import React, { useState } from 'react';
import { useGroupDetail } from '../hooks/useGroupDetail';
import { AddExpense } from './AddExpense';

interface GroupDetailProps {
  groupId: string;
  onBack: () => void;
}

export const GroupDetail: React.FC<GroupDetailProps> = ({ groupId, onBack }) => {
  const { group, expenses, balances, loading } = useGroupDetail(groupId);
  const [showAddExpense, setShowAddExpense] = useState(false);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading group details...</div>;
  if (!group) return <div className="p-8 text-center text-red-500">Group not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-4 py-4 flex items-center sticky top-0 z-10">
        <button 
          onClick={onBack}
          aria-label="back"
          className="p-2 -ml-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
        >
          <BackIcon />
        </button>
        <h1 className="ml-2 text-xl font-bold text-gray-800">{group.name}</h1>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-6">
        {/* Simplified Debts */}
        {group.simplified_debts && group.simplified_debts.length > 0 && (
          <section className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl">
            <h2 className="text-sm font-semibold text-emerald-800 mb-3 uppercase tracking-wider">Suggested Settlements</h2>
            <div className="space-y-2">
              {group.simplified_debts.map((debt: any, idx: number) => (
                <div key={idx} className="text-sm text-emerald-700 flex justify-between">
                  <span><span className="font-semibold">{debt.from}</span> owes <span className="font-semibold">{debt.to}</span></span>
                  <span className="font-bold">${debt.amount}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Individual Balances */}
        <section className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wider">Balances</h2>
          <div className="divide-y divide-gray-50">
            {balances.length === 0 ? (
              <p className="text-sm text-gray-400 italic">No balances to show.</p>
            ) : (
              balances.map((b: any) => (
                <div key={b.id} className="py-2 flex justify-between items-center">
                  <span className="text-gray-700">{b.id}</span>
                  <span className={`font-semibold ${b.net_balance >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                    {b.net_balance >= 0 ? '+' : ''}${b.net_balance}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Expenses List */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Expenses</h2>
            <button 
              onClick={() => setShowAddExpense(true)}
              className="text-sm font-bold text-emerald-600 hover:text-emerald-700"
            >
              + Add Expense
            </button>
          </div>
          
          {expenses.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-xl border border-dashed border-gray-200 text-gray-400 italic">
              No expenses yet.
            </div>
          ) : (
            expenses.map((expense) => (
              <div key={expense.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-800">{expense.description}</h3>
                  <p className="text-xs text-gray-400 mt-1">Paid by {expense.payer_id}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800">${expense.amount}</p>
                </div>
              </div>
            ))
          )}
        </section>
      </main>

      {/* Add Expense Modal Placeholder */}
      {showAddExpense && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-6 shadow-xl animate-in slide-in-from-bottom duration-300">
             <AddExpense 
               groupId={groupId} 
               members={group.members || []} 
               onClose={() => setShowAddExpense(false)} 
             />
          </div>
        </div>
      )}
    </div>
  );
};

const BackIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);

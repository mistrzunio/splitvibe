import React, { useState } from 'react';
import { useGroupDetail } from '../hooks/useGroupDetail';

interface AddExpenseProps {
  groupId: string;
  members: string[];
  onClose: () => void;
}

export const AddExpense: React.FC<AddExpenseProps> = ({ groupId, members, onClose }) => {
  const { addExpense } = useGroupDetail(groupId);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [payerId, setPayerId] = useState(members[0] || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !payerId) return;

    setIsSubmitting(true);
    const numAmount = parseFloat(amount);
    
    // Equal split strategy
    const splitAmount = parseFloat((numAmount / members.length).toFixed(2));
    const splits: Record<string, number> = {};
    members.forEach(m => {
      splits[m] = splitAmount;
    });

    try {
      await addExpense({
        description,
        amount: numAmount,
        payer_id: payerId,
        splits
      });
      onClose();
    } catch (err) {
      console.error("Failed to add expense", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-bold text-gray-800">Add Expense</h2>
        <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <CloseIcon />
        </button>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-semibold text-gray-500 uppercase">Description</label>
        <input
          type="text"
          placeholder="What was it for?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs font-semibold text-gray-500 uppercase">Amount</label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">$</span>
          <input
            type="number"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="w-full pl-8 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-bold text-lg"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-semibold text-gray-500 uppercase">Paid By</label>
        <select
          value={payerId}
          onChange={(e) => setPayerId(e.target.value)}
          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all appearance-none"
        >
          {members.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100">
        <p className="text-xs text-emerald-700">Split equally among all {members.length} members.</p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-md shadow-emerald-200 active:scale-[0.98]"
      >
        {isSubmitting ? 'Saving...' : 'Save Expense'}
      </button>
    </form>
  );
};

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

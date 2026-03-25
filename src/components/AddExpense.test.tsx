import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AddExpense } from './AddExpense';
import { useGroupDetail } from '../hooks/useGroupDetail';

vi.mock('../hooks/useGroupDetail');

describe('AddExpense Component', () => {
  it('should call addExpense with correct data for equal split', async () => {
    const addExpenseMock = vi.fn().mockResolvedValue(undefined);
    (useGroupDetail as any).mockReturnValue({
      addExpense: addExpenseMock,
    });

    render(
      <AddExpense 
        groupId="g1" 
        members={['user1', 'user2']} 
        onClose={vi.fn()} 
      />
    );

    fireEvent.change(screen.getByPlaceholderText(/What was it for?/i), { target: { value: 'Dinner' } });
    fireEvent.change(screen.getByPlaceholderText(/0.00/i), { target: { value: '20' } });
    
    // Select payer (simulated by clicking a button or radio if implemented)
    // For now let's assume it defaults to first member or current user
    
    fireEvent.click(screen.getByText(/Save Expense/i));

    await waitFor(() => {
      expect(addExpenseMock).toHaveBeenCalledWith(expect.objectContaining({
        description: 'Dinner',
        amount: 20,
        splits: { 'user1': 10, 'user2': 10 }
      }));
    });
  });
});

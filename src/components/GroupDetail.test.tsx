import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GroupDetail } from './GroupDetail';
import { useGroupDetail } from '../hooks/useGroupDetail';

vi.mock('../hooks/useGroupDetail');

describe('GroupDetail Component', () => {
  it('should render group name and expenses', () => {
    (useGroupDetail as any).mockReturnValue({
      group: { name: 'Trip to Paris', simplified_debts: [] },
      expenses: [{ id: '1', description: 'Coffee', amount: 10, payer_id: 'u1' }],
      balances: [],
      loading: false,
    });

    render(<GroupDetail groupId="1" onBack={vi.fn()} />);
    expect(screen.getByText('Trip to Paris')).toBeInTheDocument();
    expect(screen.getByText('Coffee')).toBeInTheDocument();
  });

  it('should call onBack when back button is clicked', () => {
    const onBackMock = vi.fn();
    (useGroupDetail as any).mockReturnValue({
      group: { name: 'Trip to Paris' },
      expenses: [],
      balances: [],
      loading: false,
    });

    render(<GroupDetail groupId="1" onBack={onBackMock} />);
    const backButton = screen.getByLabelText(/back/i);
    fireEvent.click(backButton);
    expect(onBackMock).toHaveBeenCalled();
  });
});

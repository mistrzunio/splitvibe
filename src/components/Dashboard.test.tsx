import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Dashboard } from './Dashboard';
import { useGroups } from '../hooks/useGroups';
import { useAuth } from '../hooks/useAuth';

vi.mock('../hooks/useGroups');
vi.mock('../hooks/useAuth');

describe('Dashboard Component', () => {
  it('should render group list', () => {
    (useGroups as any).mockReturnValue({
      groups: [{ id: '1', name: 'Trip to Paris', members: ['user-1'] }],
      loading: false,
      createGroup: vi.fn(),
    });
    (useAuth as any).mockReturnValue({
      user: { displayName: 'John Doe' },
      logout: vi.fn(),
    });

    render(<Dashboard onSelectGroup={vi.fn()} />);
    expect(screen.getByText('Trip to Paris')).toBeInTheDocument();
  });

  it('should call createGroup when form is submitted', async () => {
    const createGroupMock = vi.fn().mockResolvedValue('new-id');
    (useGroups as any).mockReturnValue({
      groups: [],
      loading: false,
      createGroup: createGroupMock,
    });
    (useAuth as any).mockReturnValue({
      user: { displayName: 'John Doe' },
      logout: vi.fn(),
    });

    render(<Dashboard onSelectGroup={vi.fn()} />);
    
    const input = screen.getByPlaceholderText(/Group Name/i);
    const button = screen.getByText(/Create Group/i);
    
    fireEvent.change(input, { target: { value: 'New Trip' } });
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(createGroupMock).toHaveBeenCalledWith('New Trip');
    });
  });
});

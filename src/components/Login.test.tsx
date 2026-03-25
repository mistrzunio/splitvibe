import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Login } from './Login';
import { useAuth } from '../hooks/useAuth';

vi.mock('../hooks/useAuth');

describe('Login Component', () => {
  it('should render login button', () => {
    (useAuth as any).mockReturnValue({
      user: null,
      loading: false,
      login: vi.fn(),
    });

    render(<Login />);
    expect(screen.getByText(/Login with Google/i)).toBeInTheDocument();
  });

  it('should call login function when button is clicked', () => {
    const loginMock = vi.fn();
    (useAuth as any).mockReturnValue({
      user: null,
      loading: false,
      login: loginMock,
    });

    render(<Login />);
    const button = screen.getByText(/Login with Google/i);
    fireEvent.click(button);
    expect(loginMock).toHaveBeenCalled();
  });

  it('should show loading state', () => {
    (useAuth as any).mockReturnValue({
      user: null,
      loading: true,
      login: vi.fn(),
    });

    render(<Login />);
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });
});

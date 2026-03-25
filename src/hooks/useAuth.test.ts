import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAuth } from './useAuth';
import { onAuthStateChanged, signInWithRedirect, signOut } from 'firebase/auth';

// Mock firebase/app
vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(),
  getApps: vi.fn(() => []),
  getApp: vi.fn(),
}));

// Mock firebase/auth
vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(),
  onAuthStateChanged: vi.fn(),
  signInWithRedirect: vi.fn(),
  signOut: vi.fn(),
  connectAuthEmulator: vi.fn(),
  GoogleAuthProvider: vi.fn(),
}));

// Mock firebase/firestore
vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(),
  connectFirestoreEmulator: vi.fn(),
  enableMultiTabIndexedDbPersistence: vi.fn().mockResolvedValue(undefined),
}));

describe('useAuth hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with loading state', () => {
    (onAuthStateChanged as any).mockReturnValue(() => {});
    const { result } = renderHook(() => useAuth());
    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBe(null);
  });

  it('should update user state when auth state changes', () => {
    let authCallback: any;
    (onAuthStateChanged as any).mockImplementation((_auth: any, callback: any) => {
      authCallback = callback;
      return () => {};
    });

    const { result } = renderHook(() => useAuth());
    
    act(() => {
      authCallback({ uid: 'test-user', displayName: 'Test User' });
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toEqual({ uid: 'test-user', displayName: 'Test User' });
  });

  it('should call signInWithRedirect when login is called', async () => {
    const { result } = renderHook(() => useAuth());
    await act(async () => {
      await result.current.login();
    });
    expect(signInWithRedirect).toHaveBeenCalled();
  });

  it('should call signOut when logout is called', async () => {
    const { result } = renderHook(() => useAuth());
    await act(async () => {
      await result.current.logout();
    });
    expect(signOut).toHaveBeenCalled();
  });
});

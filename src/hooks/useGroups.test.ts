import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGroups } from './useGroups';
import { collection, onSnapshot, addDoc } from 'firebase/firestore';

// Mock firestore
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  orderBy: vi.fn(),
  onSnapshot: vi.fn(),
  addDoc: vi.fn(),
  serverTimestamp: vi.fn(),
  getFirestore: vi.fn(),
  connectFirestoreEmulator: vi.fn(),
  enableMultiTabIndexedDbPersistence: vi.fn().mockResolvedValue(undefined),
}));

// Mock useAuth
vi.mock('./useAuth', () => ({
  useAuth: vi.fn(() => ({
    user: { uid: 'test-user' },
    loading: false
  }))
}));

describe('useGroups hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch groups for the current user', () => {
    let snapshotCallback: any;
    (onSnapshot as any).mockImplementation((_query: any, callback: any) => {
      snapshotCallback = callback;
      return () => {};
    });

    const { result } = renderHook(() => useGroups());
    
    act(() => {
      snapshotCallback({
        docs: [
          { id: 'group-1', data: () => ({ name: 'Group 1', members: ['test-user'] }) }
        ]
      });
    });

    expect(result.current.groups).toHaveLength(1);
    expect(result.current.groups[0].name).toBe('Group 1');
  });

  it('should create a new group', async () => {
    (addDoc as any).mockResolvedValue({ id: 'new-group-id' });
    
    const { result } = renderHook(() => useGroups());
    
    let newGroupId;
    await act(async () => {
      newGroupId = await result.current.createGroup('New Group');
    });

    expect(addDoc).toHaveBeenCalled();
    expect(newGroupId).toBe('new-group-id');
  });
});

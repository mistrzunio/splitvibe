import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGroupDetail } from './useGroupDetail';
import { doc, collection, onSnapshot } from 'firebase/firestore';

// Mock firestore
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  collection: vi.fn(),
  onSnapshot: vi.fn(),
  query: vi.fn(),
  orderBy: vi.fn(),
  addDoc: vi.fn(),
  serverTimestamp: vi.fn(),
  getFirestore: vi.fn(),
  connectFirestoreEmulator: vi.fn(),
  enableMultiTabIndexedDbPersistence: vi.fn().mockResolvedValue(undefined),
}));

describe('useGroupDetail hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch group data and expenses', () => {
    const callbacks: any[] = [];
    (onSnapshot as any).mockImplementation((_ref: any, callback: any) => {
      callbacks.push(callback);
      return () => {};
    });

    const { result } = renderHook(() => useGroupDetail('group-1'));
    
    act(() => {
      // 1st call: doc(db, 'groups', groupId)
      callbacks[0]({
        exists: () => true,
        id: 'group-1',
        data: () => ({ name: 'Test Group', simplified_debts: [] })
      });
      // 2nd call: query(expensesRef, ...)
      callbacks[1]({
        docs: [
          { id: 'exp-1', data: () => ({ amount: 10, description: 'Coffee' }) }
        ]
      });
      // 3rd call: collection(db, 'groups', groupId, 'balances')
      callbacks[2]({
        docs: []
      });
    });

    expect(result.current.group?.name).toBe('Test Group');
    expect(result.current.expenses).toHaveLength(1);
  });
});

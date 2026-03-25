import * as admin from 'firebase-admin';
import firebaseFunctionsTest from 'firebase-functions-test';
import { updateBalances } from './index';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

// Initialize firebase-functions-test
const testEnv = firebaseFunctionsTest({
  projectId: 'splitvibe-placeholder'
});

describe('updateBalances Cloud Function', () => {
  let db: admin.firestore.Firestore;

  beforeAll(async () => {
    // Note: This expects firestore emulator to be running on port 8080
    process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
    if (admin.apps.length === 0) {
      admin.initializeApp({ projectId: 'splitvibe-placeholder' });
    }
    db = admin.firestore();
  });

  afterAll(() => {
    testEnv.cleanup();
  });

  it('should recalculate group balances correctly when an expense is added', async () => {
    const groupId = 'group-1';
    const groupRef = db.collection('groups').doc(groupId);
    
    // Create group doc first
    await groupRef.set({ name: 'Test Group' });

    // Add an expense: A paid 30, split equally between A, B, C (10 each)
    const expenseData = {
      amount: 30,
      description: 'Dinner',
      payer_id: 'user-A',
      date: admin.firestore.Timestamp.now(),
      splits: {
        'user-A': 10,
        'user-B': 10,
        'user-C': 10
      }
    };
    
    const expenseRef = groupRef.collection('expenses').doc('expense-1');
    await expenseRef.set(expenseData);

    // Manually trigger the function (or wrap it with testEnv)
    const wrapped = testEnv.wrap(updateBalances);
    
    const change = testEnv.firestore.makeDocumentSnapshot(expenseData, `groups/${groupId}/expenses/expense-1`);
    
    await wrapped({
      params: { groupId, expenseId: 'expense-1' },
      data: change,
      before: undefined,
      after: change
    } as any);

    // Check balances
    const balanceA = await groupRef.collection('balances').doc('user-A').get();
    const balanceB = await groupRef.collection('balances').doc('user-B').get();
    const balanceC = await groupRef.collection('balances').doc('user-C').get();

    // User A: +30 (paid) - 10 (owe) = +20
    expect(balanceA.data()?.net_balance).toBe(20);
    // User B: -10
    expect(balanceB.data()?.net_balance).toBe(-10);
    // User C: -10
    expect(balanceC.data()?.net_balance).toBe(-10);

    // Check simplified debts on the group
    const groupDoc = await groupRef.get();
    const debts = groupDoc.data()?.simplified_debts;
    
    expect(debts).toHaveLength(2);
    expect(debts).toContainEqual({ from: 'user-B', to: 'user-A', amount: 10 });
    expect(debts).toContainEqual({ from: 'user-C', to: 'user-A', amount: 10 });
  });
});

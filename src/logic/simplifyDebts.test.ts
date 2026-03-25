import { describe, it, expect } from 'vitest';
import { simplifyDebts } from './simplifyDebts';

describe('simplifyDebts', () => {
  it('should return empty array for empty balances', () => {
    expect(simplifyDebts({})).toEqual([]);
  });

  it('should return empty array when all balances are zero', () => {
    expect(simplifyDebts({ 'user1': 0, 'user2': 0 })).toEqual([]);
  });

  it('should simplify a simple chain of debts', () => {
    // A owes B 10, B owes C 10 => A owes C 10
    const balances = {
      'A': -10,
      'B': 0,
      'C': 10
    };
    const result = simplifyDebts(balances);
    expect(result).toHaveLength(1);
    expect(result).toContainEqual({ from: 'A', to: 'C', amount: 10 });
  });

  it('should handle multiple debtors and creditors', () => {
    // A: -5, B: -5, C: 10
    const balances = {
      'A': -5,
      'B': -5,
      'C': 10
    };
    const result = simplifyDebts(balances);
    expect(result).toHaveLength(2);
    expect(result).toContainEqual({ from: 'A', to: 'C', amount: 5 });
    expect(result).toContainEqual({ from: 'B', to: 'C', amount: 5 });
  });

  it('should handle more complex scenarios', () => {
    // A: -10, B: -20, C: 15, D: 15
    const balances = {
      'A': -10,
      'B': -20,
      'C': 15,
      'D': 15
    };
    const result = simplifyDebts(balances);
    
    // Total owed must be 30, total received must be 30
    const totalAmount = result.reduce((sum, t) => sum + t.amount, 0);
    expect(totalAmount).toBe(30);
    
    // Verify each person's net impact from transactions matches their balance
    const netImpact: Record<string, number> = {};
    for (const person in balances) netImpact[person] = 0;
    
    result.forEach(t => {
      netImpact[t.from] -= t.amount;
      netImpact[t.to] += t.amount;
    });
    
    for (const person in balances) {
      expect(netImpact[person]).toBeCloseTo(balances[person]);
    }
  });

  it('should handle floating point precision', () => {
    const balances = {
      'A': -10.0000001,
      'B': 10.0000001
    };
    const result = simplifyDebts(balances);
    expect(result[0].amount).toBeCloseTo(10, 5);
  });
});

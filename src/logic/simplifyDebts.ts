export interface Transaction {
  from: string;
  to: string;
  amount: number;
}

export function simplifyDebts(balances: Record<string, number>): Transaction[] {
  const transactions: Transaction[] = [];
  
  // 1. Filter out zero balances and separate into debtors and creditors
  const debtors: { uid: string; amount: number }[] = [];
  const creditors: { uid: string; amount: number }[] = [];
  
  for (const uid in balances) {
    const amount = balances[uid];
    if (Math.abs(amount) < 0.01) continue;
    
    if (amount < 0) {
      debtors.push({ uid, amount: -amount });
    } else {
      creditors.push({ uid, amount });
    }
  }
  
  // Sort descending to settle largest amounts first
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);
  
  let i = 0; // debtor index
  let j = 0; // creditor index
  
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    
    const settleAmount = Math.min(debtor.amount, creditor.amount);
    
    if (settleAmount > 0) {
      transactions.push({
        from: debtor.uid,
        to: creditor.uid,
        amount: Number(settleAmount.toFixed(2))
      });
    }
    
    debtor.amount -= settleAmount;
    creditor.amount -= settleAmount;
    
    if (debtor.amount < 0.01) i++;
    if (creditor.amount < 0.01) j++;
  }
  
  return transactions;
}

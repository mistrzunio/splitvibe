import { useState, useEffect } from 'react';
import { 
  doc, 
  collection, 
  onSnapshot, 
  query, 
  orderBy,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';

export interface Expense {
  id: string;
  amount: number;
  description: string;
  payer_id: string;
  splits: Record<string, number>;
  date: any;
}

export function useGroupDetail(groupId: string) {
  const [group, setGroup] = useState<any>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [balances, setBalances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!groupId) return;

    const groupRef = doc(db, 'groups', groupId);
    const expensesRef = collection(db, 'groups', groupId, 'expenses');
    const balancesRef = collection(db, 'groups', groupId, 'balances');

    const unsubscribeGroup = onSnapshot(groupRef, (snapshot) => {
      if (snapshot.exists()) {
        setGroup({ id: snapshot.id, ...snapshot.data() });
      }
    });

    const expensesQuery = query(expensesRef, orderBy('date', 'desc'));
    const unsubscribeExpenses = onSnapshot(expensesQuery, (snapshot) => {
      const expensesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Expense[];
      setExpenses(expensesData);
    });

    const unsubscribeBalances = onSnapshot(balancesRef, (snapshot) => {
      const balancesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBalances(balancesData);
      setLoading(false);
    });

    return () => {
      unsubscribeGroup();
      unsubscribeExpenses();
      unsubscribeBalances();
    };
  }, [groupId]);

  const addExpense = async (expense: Omit<Expense, 'id' | 'date'>) => {
    const expensesRef = collection(db, 'groups', groupId, 'expenses');
    await addDoc(expensesRef, {
      ...expense,
      date: serverTimestamp()
    });
  };

  return { group, expenses, balances, loading, addExpense };
}

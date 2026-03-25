import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  serverTimestamp,
  orderBy
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './useAuth';

export interface Group {
  id: string;
  name: string;
  members: string[];
  created_at?: any;
}

export function useGroups() {
  const { user } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setGroups([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'groups'),
      where('members', 'array-contains', user.uid),
      orderBy('created_at', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const groupsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Group[];
      setGroups(groupsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const createGroup = async (name: string) => {
    if (!user) throw new Error('User must be logged in to create a group');
    
    const docRef = await addDoc(collection(db, 'groups'), {
      name,
      members: [user.uid],
      created_at: serverTimestamp(),
    });
    
    return docRef.id;
  };

  return { groups, loading, createGroup };
}

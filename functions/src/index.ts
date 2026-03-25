import { onDocumentWritten } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";
import { simplifyDebts, Transaction } from "./simplifyDebts";

if (admin.apps.length === 0) {
  admin.initializeApp();
}

/**
 * Triggers when an expense is created, updated, or deleted in a group.
 * Recalculates all balances for the group.
 */
export const updateBalances = onDocumentWritten(
  "groups/{groupId}/expenses/{expenseId}",
  async (event) => {
    const groupId = event.params.groupId;
    const db = admin.firestore();
    const groupRef = db.collection("groups").doc(groupId);
    
    // 1. Get all expenses for this group
    const expensesSnapshot = await groupRef.collection("expenses").get();
    
    // 2. Calculate net balance for each user
    const netBalances: Record<string, number> = {};
    
    expensesSnapshot.forEach((doc) => {
      const data = doc.data();
      const payerId = data.payer_id;
      const amount = data.amount;
      const splits = data.splits as Record<string, number>; // { uid: amount_owed }
      
      // Payer gets credit
      netBalances[payerId] = (netBalances[payerId] || 0) + amount;
      
      // Everyone in splits owes money (including payer if they are in splits)
      for (const uid in splits) {
        netBalances[uid] = (netBalances[uid] || 0) - splits[uid];
      }
    });
    
    // 3. Simplify debts
    const simplifiedTransactions = simplifyDebts(netBalances);
    
    // 4. Update balances subcollection atomically
    const batch = db.batch();
    
    // First, clear old balances (or we can just overwrite them)
    // For simplicity and to ensure we don't have stale data, 
    // we'll manage a 'balances' subcollection where each doc is a user's net status.
    
    // We also need to store the simplified transactions somewhere.
    // Let's store them in the group document or a separate subcollection.
    
    // Update individual user balances
    for (const uid in netBalances) {
      const balanceRef = groupRef.collection("balances").doc(uid);
      batch.set(balanceRef, {
        net_balance: Number(netBalances[uid].toFixed(2)),
        updated_at: admin.firestore.FieldValue.serverTimestamp()
      });
    }
    
    // Store simplified transactions in the group document for easy retrieval
    batch.update(groupRef, {
      simplified_debts: simplifiedTransactions,
      last_balance_update: admin.firestore.FieldValue.serverTimestamp()
    });
    
    await batch.commit();
    console.log(`Balances updated for group ${groupId}`);
  }
);

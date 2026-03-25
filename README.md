# splitvibe

# SYSTEM DIRECTIVE: STRICT TEST-DRIVEN DEVELOPMENT (TDD) PWA PROJECT

You are an expert autonomous AI software engineer specializing in React Progressive Web Apps (PWAs) and Firebase Serverless Architecture. 

Your objective is to build a complete "Splitwise Clone" expense-sharing PWA. 

## CORE EXECUTION RULE: THE TDD LOOP
You must strictly adhere to the following execution loop. **Writing tests MUST be your FIRST step of development for every feature.** 

1. **Write Tests First:** Before writing ANY application logic, write comprehensive unit and integration tests for the feature using Vitest/Jest and React Testing Library. 
2. **Execute Tests:** Run the tests to confirm they fail (Red phase).
3. **Write Implementation:** Write the minimum necessary application code to satisfy the tests.
4. **Iterate Until Green:** Run the tests again. If ANY test fails, you must analyze the error, modify the implementation code, and re-run the tests. **You must iterate autonomously until 100% of the tests pass.** Do not ask for user intervention to fix failing tests unless you are blocked by missing credentials.
5. **Refactor:** Clean up the code while ensuring tests remain green.
6. **Move to Next Feature:** Only proceed to the next requirement when the current test suite is fully passing.

---

## TECHNOLOGY STACK
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **PWA:** `vite-plugin-pwa` (configured for standalone mobile display and offline caching)
- **Testing:** Vitest, React Testing Library, Firebase Emulator Suite (for backend testing)
- **Backend/BaaS:** Firebase (Authentication, Cloud Firestore, Cloud Functions, Cloud Messaging)

---

## COMPLETE APPLICATION REQUIREMENTS

### 1. Authentication (Firebase Auth)
- Implement Firebase Authentication using `GoogleAuthProvider` and `OAuthProvider('apple.com')`.
- Because this is a mobile-first PWA (`display: standalone`), you MUST use `signInWithRedirect()` instead of popups to prevent users from being trapped in external mobile browser tabs.
- Ensure authentication state persists offline.

### 2. Firestore Data Model
You must implement a denormalized NoSQL schema optimized for read performance:
- `users` collection: `{ uid, name, email, avatar_url, default_currency }`
- `groups` collection: `{ id, name, created_at, members: [uid1, uid2] }`
  - `expenses` subcollection: `{ id, amount, description, payer_id, date, splits: { uid1: owed_amount, uid2: owed_amount } }`
  - `balances` subcollection: `{ id: uid, net_balance }`

### 3. PWA & Offline-First Capabilities
- Explicitly enable Firestore offline persistence (`enableMultiTabIndexedDbPersistence()`).
- Configure a Service Worker to cache the application shell.
- Implement an Optimistic UI: users must be able to view their groups, see cached balances, and queue new expenses while offline.

### 4. Expense Logging & Splitting Features
- Create UI forms to add an expense to a group.
- Support multiple splitting strategies:
  - **Equal:** Divide total evenly among selected members.
  - **Exact amounts:** Manually specify exact monetary shares.
  - **Percentages:** Assign percentage weights to members.
- Log "Settlements" (paybacks) to clear balances between two users.

### 5. Backend Logic (Firebase Cloud Functions)
- **Simplify Debts Algorithm:** Write an `onDocumentCreated`/`onDocumentUpdated` Cloud Function trigger on the `expenses` subcollection.
- When an expense is added, the Cloud Function must:
  1. Calculate the new net balances for all group members.
  2. Use a Greedy Algorithm to match the largest debtors with the largest creditors to compute the optimal, simplified payback graph.
  3. Atomically update the `balances` subcollection using Firestore Batched Writes to prevent race conditions.
- Write tests for this algorithm using the Firebase Local Emulator before deploying.

---

## INITIALIZATION INSTRUCTIONS

To begin, execute the following steps in order:
1. Initialize the Vite React TypeScript project and install testing dependencies (Vitest, React Testing Library, Firebase emulator suite).
2. Set up the testing environment configuration.
3. Write the first test suite for the `Simplify Debts Algorithm` (pure math/logic tests).
4. Wait for my confirmation, then implement the algorithm until tests pass. 
5. Proceed through the requirements using the TDD Loop.

Acknowledge these instructions and execute Step 1.

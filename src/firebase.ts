import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, enableMultiTabIndexedDbPersistence } from "firebase/firestore";

// These would be replaced by actual environment variables in a real app
const firebaseConfig = {
  apiKey: "placeholder-api-key",
  authDomain: "splitvibe-placeholder.firebaseapp.com",
  projectId: "splitvibe-placeholder",
  storageBucket: "splitvibe-placeholder.appspot.com",
  messagingSenderId: "placeholder-sender-id",
  appId: "placeholder-app-id"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// For testing purposes, we might want to skip emulator connection if it's already connected
// or if we're in a specific test environment.
let emulatorsConnected = false;

export function setupEmulators() {
  if (emulatorsConnected) return;
  
  if (import.meta.env.DEV || import.meta.env.MODE === 'test') {
    try {
      connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
      connectFirestoreEmulator(db, "localhost", 8080);
      emulatorsConnected = true;
    } catch (e) {
      console.warn("Emulators already connected or failed to connect", e);
    }
  }
}

// Enable offline persistence for PWA
if (typeof window !== "undefined" && !import.meta.env.MODE === 'test') {
  enableMultiTabIndexedDbPersistence(db).catch((err) => {
    if (err.code === "failed-precondition") {
      console.warn("Firestore persistence failed-precondition");
    } else if (err.code === "unimplemented") {
      console.warn("Firestore persistence unimplemented");
    }
  });
}

export { auth, db };

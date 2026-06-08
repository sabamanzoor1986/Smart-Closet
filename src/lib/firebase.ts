import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where 
} from "firebase/firestore";

export interface FirebaseCredentials {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  databaseId?: string;
}

// 1. Load from Vite standard env variables
const envConfig: FirebaseCredentials = {
  apiKey: (import.meta as any).env?.VITE_FIREBASE_API_KEY || "",
  authDomain: (import.meta as any).env?.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: (import.meta as any).env?.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: (import.meta as any).env?.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: (import.meta as any).env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: (import.meta as any).env?.VITE_FIREBASE_APP_ID || "",
  databaseId: (import.meta as any).env?.VITE_FIREBASE_DATABASE_ID || ""
};

// Helper to determine if a set of config is full and valid
export function isValidConfig(conf: FirebaseCredentials): boolean {
  return !!(conf.apiKey && conf.projectId && conf.appId);
}

// Gets the active config (checks localStorage first, then env)
export function getActiveFirebaseConfig(): FirebaseCredentials {
  try {
    const saved = localStorage.getItem("user_firebase_credentials");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (isValidConfig(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Unable to parse stored firebase config, falling back to env", e);
  }
  return envConfig;
}

// Check if Firebase is active
export function isFirebaseEnabled(): boolean {
  return isValidConfig(getActiveFirebaseConfig());
}

// Initialize dynamic Firebase
let firebaseAppInstance: any = null;
let firestoreDbInstance: any = null;

export function getFirebaseInstance() {
  const config = getActiveFirebaseConfig();
  if (!isValidConfig(config)) {
    return { app: null, db: null };
  }

  if (!firebaseAppInstance) {
    try {
      // If already initialized elements, reuse
      if (getApps().length > 0) {
        firebaseAppInstance = getApp();
      } else {
        firebaseAppInstance = initializeApp({
          apiKey: config.apiKey,
          authDomain: config.authDomain,
          projectId: config.projectId,
          storageBucket: config.storageBucket,
          messagingSenderId: config.messagingSenderId,
          appId: config.appId
        });
      }
      firestoreDbInstance = getFirestore(firebaseAppInstance, config.databaseId);
    } catch (error) {
      console.error("Firebase Initialization Failure:", error);
      return { app: null, db: null };
    }
  }

  return { app: firebaseAppInstance, db: firestoreDbInstance };
}

// Reset instance caches if credentials change
export function clearFirebaseCache() {
  firebaseAppInstance = null;
  firestoreDbInstance = null;
}

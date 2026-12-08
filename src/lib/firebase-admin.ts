import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Server-only Firestore access with full rights (bypasses security rules).
 * Needs the service account key in the FIREBASE_SERVICE_ACCOUNT environment variable.
 * Never import this in client code.
 */
export function getAdmin() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT is not set");
  const app = getApps()[0] ?? initializeApp({ credential: cert(JSON.parse(raw)) });
  return { db: getFirestore(app) };
}
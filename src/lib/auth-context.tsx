
"use client";

import {
  onAuthStateChanged,
  signOut,
  type User,
} from "firebase/auth";

import {
  doc,
  getDoc,
  onSnapshot,
} from "firebase/firestore";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { auth, db } from "./firebase";
import type { Restaurant } from "./types";

interface AuthState {
  user: User | null;
  restaurant: Restaurant | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
}

const initial: AuthState = {
  user: null,
  restaurant: null,
  isAdmin: false,
  loading: true,
  authError: null,
};

const AuthContext = createContext<AuthState>(initial);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [state, setState] = useState<AuthState>(initial);

  useEffect(() => {
    let active = true;
    let requestId = 0;
    let stopRestaurant: (() => void) | undefined;

    const stopAuth = onAuthStateChanged(auth(), async (user) => {
      const currentRequest = ++requestId;

      stopRestaurant?.();
      stopRestaurant = undefined;

      if (!user) {
        if (!active) return;

        setState({
          user: null,
          restaurant: null,
          isAdmin: false,
          loading: false,
          authError: null,
        });
        return;
      }

      setState({
        user,
        restaurant: null,
        isAdmin: false,
        loading: true,
        authError: null,
      });

      try {
        const adminRef = doc(db(), "admins", user.uid);
        const adminSnap = await getDoc(adminRef);

        console.log("ADMIN CHECK:", {
          uid: user.uid,
          documentExists: adminSnap.exists(),
          adminData: adminSnap.data(),
        });

        if (!active || currentRequest !== requestId) return;

        // A document in the admins collection identifies an administrator.
        if (adminSnap.exists()) {
          setState({
            user,
            restaurant: null,
            isAdmin: true,
            loading: false,
            authError: null,
          });

          return;
        }

        // No admin document: check the restaurant account.
        stopRestaurant = onSnapshot(
          doc(db(), "restaurants", user.uid),

          (restaurantSnap) => {
            if (!active || currentRequest !== requestId) return;

            const restaurant = restaurantSnap.exists()
              ? ({
                  ...restaurantSnap.data(),
                  uid: user.uid,
                } as Restaurant)
              : null;

            console.log("RESTAURANT CHECK:", {
              uid: user.uid,
              documentExists: restaurantSnap.exists(),
              restaurantData: restaurantSnap.data(),
            });

            setState({
              user,
              restaurant,
              isAdmin: false,
              loading: false,
              authError: null,
            });
          },

          (error) => {
            console.error("RESTAURANT FIRESTORE ERROR:", error);

            if (!active || currentRequest !== requestId) return;

            setState({
              user,
              restaurant: null,
              isAdmin: false,
              loading: false,
              authError: error.message,
            });
          }
        );
      } catch (error) {
        console.error("ADMIN VERIFICATION ERROR:", error);

        if (!active || currentRequest !== requestId) return;

        setState({
          user,
          restaurant: null,
          isAdmin: false,
          loading: false,
          authError:
            error instanceof Error
              ? error.message
              : "Unable to verify your account.",
        });
      }
    });

    return () => {
      active = false;
      requestId++;
      stopAuth();
      stopRestaurant?.();
    };
  }, []);

  return (
    <AuthContext.Provider value={state}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

export const logout = () => signOut(auth());

"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { useAppStore } from "@/store/useAppStore";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setAuthUser = useAppStore((s) => s.setAuthUser);
  const setAuthReady = useAppStore((s) => s.setAuthReady);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setAuthReady(true);
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setAuthUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          registeredAt:
            firebaseUser.metadata?.creationTime || new Date().toISOString(),
        });
      } else {
        setAuthUser(null);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [setAuthUser, setAuthReady]);

  return <>{children}</>;
}

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  browserLocalPersistence,
  getRedirectResult,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "@firebase/auth";
import { auth, googleProvider } from "../components/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    let unsubscribe = undefined;

    async function initializeAuth() {
      try {
        await setPersistence(auth, browserLocalPersistence);
        const result = await getRedirectResult(auth);
        if (cancelled) return;
        if (result?.user) setUser(result.user);
      } catch (error) {
        if (!cancelled) {
          setAuthError(error?.message || "Unable to complete Google sign-in.");
        }
      }

      if (cancelled) return;
      unsubscribe = onAuthStateChanged(auth, (nextUser) => {
        setUser(nextUser);
        setLoading(false);
      });
    }

    initializeAuth();
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    authError,
    authConfigured: Boolean(auth),
    signInWithGoogle: async () => {
      if (!auth || !googleProvider) {
        throw new Error("Firebase authentication is not configured for this build.");
      }
      try {
        const result = await signInWithPopup(auth, googleProvider);
        setUser(result.user);
        return result;
      } catch (error) {
        if (error?.code === "auth/popup-blocked") {
          return signInWithRedirect(auth, googleProvider);
        }
        throw error;
      }
    },
    signOutUser: () => auth ? signOut(auth) : Promise.resolve(),
  }), [user, loading, authError]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return value;
}

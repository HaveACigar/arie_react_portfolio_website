import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getRedirectResult, onAuthStateChanged, signInWithRedirect, signOut } from "@firebase/auth";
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

    getRedirectResult(auth).catch((error) => {
      setAuthError(error?.message || "Unable to complete Google sign-in.");
      setLoading(false);
    });

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    authError,
    authConfigured: Boolean(auth),
    signInWithGoogle: () => {
      if (!auth || !googleProvider) {
        return Promise.reject(new Error("Firebase authentication is not configured for this build."));
      }
      return signInWithRedirect(auth, googleProvider);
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

import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./auth.context.js";
import { getMe } from "./services/auth.api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [restoreError, setRestoreError] = useState(null);

  const applySession = useCallback((request) => {
    return request
      .then((data) => {
        setUser(data?.user ?? null);
        setRestoreError(null);
      })
      .catch((error) => {
        console.error("Failed to restore the authentication session:", error);
        setRestoreError(error);
      })
      .finally(() => setLoading(false));
  }, []);

  const restoreSession = useCallback(async () => {
    setLoading(true);
    setRestoreError(null);
    await applySession(getMe());
  }, [applySession]);

  useEffect(() => {
    applySession(getMe());
  }, [applySession]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, setLoading, restoreError, restoreSession }}>
      {children}
    </AuthContext.Provider>
  );
};

import { useCallback, useEffect, useRef, useState } from "react";
import { AuthContext } from "./auth.context.js";
import { getMe } from "./services/auth.api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [restoreError, setRestoreError] = useState(null);
  const inFlightRestoreRef = useRef(null);

  const restoreSession = useCallback(() => {
    if (inFlightRestoreRef.current) {
      return inFlightRestoreRef.current;
    }

    setLoading(true);
    setRestoreError(null);

    const request = getMe()
      .then((data) => {
        setUser(data?.user ?? null);
        setRestoreError(null);
      })
      .catch((error) => {
        setRestoreError(error);
      })
      .finally(() => {
        inFlightRestoreRef.current = null;
        setLoading(false);
      });

    inFlightRestoreRef.current = request;
    return request;
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, setLoading, restoreError, restoreSession }}>
      {children}
    </AuthContext.Provider>
  );
};

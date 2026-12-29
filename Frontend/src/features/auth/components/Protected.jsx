import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router";
import SiteHeader from "../../../components/SiteHeader";
import SiteFooter from "../../../components/SiteFooter";
import SplitButton from "../../../components/SplitButton";

const Protected = ({ children }) => {
  const { loading, user, restoreError, restoreSession } = useAuth();
  const [slowLoad, setSlowLoad] = useState(false);

  useEffect(() => {
    if (!loading) {
      return undefined;
    }
    const timer = setTimeout(() => setSlowLoad(true), 3500);
    return () => {
      clearTimeout(timer);
      setSlowLoad(false);
    };
  }, [loading]);

  if (loading) {
    return (
      <div className="protected-loading">
        <SiteHeader />
        <main role="status" aria-live="polite">
          <div className="scan-sheet" aria-hidden="true">
            <div className="scan-sheet__beam" />
            <div className="scan-sheet__lines">
              <span className="scan-sheet__line scan-sheet__line--head" />
              <span className="scan-sheet__line scan-sheet__line--wide" />
              <span className="scan-sheet__line scan-sheet__line--mid" />
              <span className="scan-sheet__line scan-sheet__line--short" />
            </div>
          </div>
          <h1>{slowLoad ? "Waking up the server…" : "Restoring your session"}</h1>
          <p>
            {slowLoad
              ? "The backend is starting up from sleep. This can take 30–50 seconds on the first visit."
              : "One moment while we check your sign-in."}
          </p>
          <div className="protected-loading__bar" aria-hidden="true">
            <span />
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (restoreError && !user) {
    return (
      <div className="protected-loading">
        <SiteHeader />
        <main role="alert">
          <h1>We couldn’t check your sign-in</h1>
          <p>Check your connection and try again. If the problem continues, please try again later.</p>
          <div style={{ marginTop: "24px" }}>
            <SplitButton onClick={restoreSession}>Try again</SplitButton>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return children;
};

export default Protected;

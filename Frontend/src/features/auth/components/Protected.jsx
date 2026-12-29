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
    window.scrollTo({ top: 0, behavior: "auto" });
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
          <div className="protected-loading__frame">
            <div className="protected-loading__orbit" aria-hidden="true">
              <i className="protected-loading__ring protected-loading__ring--outer" />
              <i className="protected-loading__ring protected-loading__ring--inner" />
              <span className="protected-loading__core" />
            </div>
            <span className="protected-loading__eyebrow">PrepWise Studio</span>
            <h1>
              {slowLoad ? (
                <>Waking up the <span>server…</span></>
              ) : (
                <>Restoring your <span>session</span></>
              )}
            </h1>
            <p>
              {slowLoad
                ? "The backend is starting up from sleep. This can take 30–50 seconds on the first visit."
                : "One moment while we securely verify your sign-in."}
            </p>
            <div className="protected-loading__bar" aria-hidden="true">
              <span />
            </div>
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

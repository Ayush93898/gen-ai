// as we want to build protected routes
// but how do we get to know
//  simple jo context me user hai -- agr uski koi value hai...it means loggedIn h
// or agr null hai toh nhi h

import { lazy, Suspense, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { Link, Navigate } from "react-router";
import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";

const NeuralField = lazy(() => import("../../../components/NeuralField"));

const Protected = ({ children }) => {
  const { loading, user, restoreError, restoreSession } = useAuth();
  const [slowLoad, setSlowLoad] = useState(false);

  useEffect(() => {
    if (!loading) {
      return;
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
        <Suspense fallback={null}>
          <NeuralField />
        </Suspense>
        <header><Brand /></header>
        <main role="status">
          <span className="protected-loading__spinner" aria-hidden="true" />
          <h1>{slowLoad ? "Waking up the server…" : "Restoring your session"}</h1>
          <p>
            {slowLoad
              ? "The backend is starting up from sleep. This can take 30–50 seconds on the first visit."
              : "One moment while we check your sign-in."}
          </p>
          <div className="protected-loading__bar" aria-hidden="true">
            <span />
          </div>
          {slowLoad && (
            <Link className="protected-loading__link" to="/login">
              Sign in directly <span aria-hidden="true">→</span>
            </Link>
          )}
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (restoreError && !user) {
    return (
      <div className="protected-loading">
        <Suspense fallback={null}>
          <NeuralField />
        </Suspense>
        <header><Brand /></header>
        <main role="alert">
          <h1>We couldn't check your sign-in</h1>
          <p>Check your connection and try again. If the problem continues, please try again later.</p>
          <button className="protected-loading__retry" type="button" onClick={restoreSession}>
            Try again
          </button>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={"/login"}/>
  }

  return children;
};

export default Protected;

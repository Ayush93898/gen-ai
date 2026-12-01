// as we want to build protected routes
// but how do we get to know
//  simple jo context me user hai -- agr uski koi value hai...it means loggedIn h
// or agr null hai toh nhi h

import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router";
import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";

const Protected = ({ children }) => {
  const { loading, user, restoreError, restoreSession } = useAuth();
 

  if (loading) {
    return (
      <div className="protected-loading">
        <header><Brand /></header>
        <main role="status">
          <span className="protected-loading__spinner" aria-hidden="true" />
          <h1>Restoring your session</h1>
          <p>One moment while we check your sign-in.</p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (restoreError && !user) {
    return (
      <div className="protected-loading">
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

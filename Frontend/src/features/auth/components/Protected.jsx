// as we want to build protected routes
// but how do we get to know
//  simple jo context me user hai -- agr uski koi value hai...it means loggedIn h
// or agr null hai toh nhi h

import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router";
import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";

const Protected = ({ children }) => {
  const { loading, user } = useAuth();
 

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

  if (!user) {
    return <Navigate to={"/login"}/>
  }

  return children;
};

export default Protected;

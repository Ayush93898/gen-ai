import { useAuth } from "../features/auth/hooks/useAuth";
import Home from "../features/interview/pages/Home";
import LandingPage from "../features/landing/pages/LandingPage";

/**
 * Renders the authenticated PrepWise workspace when signed in,
 * and the public product launch Landing Page when signed out.
 */
export default function RootEntry() {
  const { user } = useAuth();
  return user ? <Home /> : <LandingPage />;
}

import { createBrowserRouter } from "react-router";
import Login from "./features/auth/pages/login/Login";
import Register from "./features/auth/pages/register/Register";
import Protected from "./features/auth/components/Protected";
import Home from "./features/interview/pages/Home";
import Interview from "./features/interview/pages/interview";
import InfoPage from "./features/info/pages/InfoPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/",
    element: (
      <Protected>
        <Home />
      </Protected>
    ),
  },
  {
    path: "/interview/:interviewId",
    element: (
      <Protected>
        <Interview />
      </Protected>
    ),
  },
  { path: "/about", element: <InfoPage page="about" /> },
  { path: "/how-it-works", element: <InfoPage page="how-it-works" /> },
  { path: "/guide", element: <InfoPage page="guide" /> },
  { path: "/faq", element: <InfoPage page="faq" /> },
  { path: "/privacy", element: <InfoPage page="privacy" /> },
  { path: "/terms", element: <InfoPage page="terms" /> },
  { path: "/contact", element: <InfoPage page="contact" /> },
  { path: "*", element: <InfoPage page="not-found" /> },
]);

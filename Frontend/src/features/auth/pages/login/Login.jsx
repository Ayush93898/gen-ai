import { Link, useNavigate } from "react-router";
import { useState } from "react";
import AuthLayout from "../../components/AuthLayout";
import { useAuth } from "../../hooks/useAuth";
import "../../style/auth.scss";

export default function Login() {
  const navigate = useNavigate();
  const { loading, handleLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await handleLogin({ email, password });
      navigate("/", { replace: true });
    } catch (loginError) {
      setError(loginError?.message || "Invalid email or password.");
    }
  };

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Pick up where you left off."
      description="Sign in to continue building a more confident interview plan."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <div className="auth-field">
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            autoComplete="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError("");
            }}
            required
          />
        </div>
        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            autoComplete="current-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (error) setError("");
            }}
            required
          />
        </div>
        <button className="auth-submit" type="submit" disabled={loading} aria-busy={loading}>
          {loading && <span className="button-spinner" aria-hidden="true" />}
          {loading ? "Signing in..." : "Sign in"}
          {!loading && <span aria-hidden="true">→</span>}
        </button>
      </form>
      <p className="auth-switch">New to Prepwise? <Link to="/register">Create an account</Link></p>
    </AuthLayout>
  );
}

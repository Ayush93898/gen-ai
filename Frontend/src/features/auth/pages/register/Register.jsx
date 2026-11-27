import { Link, useNavigate } from "react-router";
import { useState } from "react";
import AuthLayout from "../../components/AuthLayout";
import { useAuth } from "../../hooks/useAuth";
import "../../style/auth.scss";

export default function Register() {
  const { loading, handleRegister } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await handleRegister({ username, email, password });
      navigate("/", { replace: true });
    } catch (registrationError) {
      setError(registrationError?.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <AuthLayout
      eyebrow="Get started"
      title="Make room for your next opportunity."
      description="Create an account to save interview plans and keep your preparation in one place."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <div className="auth-field">
          <label htmlFor="register-username">Name</label>
          <input
            id="register-username"
            autoComplete="username"
            type="text"
            placeholder="Your name"
            value={username}
            onChange={(event) => {
              setUsername(event.target.value);
              if (error) setError("");
            }}
            required
          />
        </div>
        <div className="auth-field">
          <label htmlFor="register-email">Email address</label>
          <input
            id="register-email"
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
          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            autoComplete="new-password"
            type="password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (error) setError("");
            }}
            minLength={8}
            required
          />
        </div>
        <button className="auth-submit" type="submit" disabled={loading} aria-busy={loading}>
          {loading && <span className="button-spinner" aria-hidden="true" />}
          {loading ? "Creating account..." : "Create account"}
          {!loading && <span aria-hidden="true">→</span>}
        </button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
    </AuthLayout>
  );
}

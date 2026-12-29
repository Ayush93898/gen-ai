import { Link, useNavigate } from "react-router";
import { useState } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import SplitButton from "../../../../components/SplitButton";
import { useAuth } from "../../hooks/useAuth";

export default function Login() {
  const navigate = useNavigate();
  const { loading, handleLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <>
      <div className="auth-card__heading">
        <span className="auth-card__eyebrow">Welcome back</span>
        <h2>Pick up where you left off.</h2>
        <p>Sign in to continue building a more confident interview plan.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <div className="auth-field">
          <label htmlFor="login-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail className="auth-input-icon" size={15} strokeWidth={1.7} aria-hidden="true" />
            <input
              id="login-email"
              name="email"
              autoComplete="email"
              spellCheck={false}
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError("");
              }}
              required
            />
            <i className="auth-input-line" aria-hidden="true" />
          </div>
        </div>
        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <div className="auth-input-wrap auth-password-wrap">
            <Lock className="auth-input-icon" size={15} strokeWidth={1.7} aria-hidden="true" />
            <input
              id="login-password"
              name="password"
              autoComplete="current-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (error) setError("");
              }}
              required
            />
            <button
              type="button"
              className="auth-password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
            </button>
            <i className="auth-input-line" aria-hidden="true" />
          </div>
        </div>
        <SplitButton
          type="submit"
          className="auth-submit-cta"
          disabled={loading}
          loading={loading}
        >
          {loading ? "Signing in…" : "Sign in"}
        </SplitButton>
      </form>
      <p className="auth-switch">
        New to PrepWise? <Link to="/register">Create an account</Link>
      </p>
    </>
  );
}

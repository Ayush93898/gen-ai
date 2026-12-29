import { Link, useNavigate } from "react-router";
import { useState } from "react";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import SplitButton from "../../../../components/SplitButton";
import { useAuth } from "../../hooks/useAuth";

export default function Register() {
  const { loading, handleRegister } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <>
      <div className="auth-card__heading">
        <span className="auth-card__eyebrow">Get started</span>
        <h2>Make room for your next opportunity.</h2>
        <p>Create an account to save interview plans and keep your preparation in one place.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <div className="auth-field">
          <label htmlFor="register-username">Name</label>
          <div className="auth-input-wrap">
            <User className="auth-input-icon" size={15} strokeWidth={1.7} aria-hidden="true" />
            <input
              id="register-username"
              name="username"
              autoComplete="name"
              type="text"
              placeholder="Your name"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                if (error) setError("");
              }}
              required
            />
            <i className="auth-input-line" aria-hidden="true" />
          </div>
        </div>
        <div className="auth-field">
          <label htmlFor="register-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail className="auth-input-icon" size={15} strokeWidth={1.7} aria-hidden="true" />
            <input
              id="register-email"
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
          <label htmlFor="register-password">Password</label>
          <div className="auth-input-wrap auth-password-wrap">
            <Lock className="auth-input-icon" size={15} strokeWidth={1.7} aria-hidden="true" />
            <input
              id="register-password"
              name="password"
              autoComplete="new-password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (error) setError("");
              }}
              minLength={8}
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
          {loading ? "Creating account…" : "Create account"}
        </SplitButton>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </>
  );
}

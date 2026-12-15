import PropTypes from "prop-types";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./AuthForm.css";

// Matches MIN_PASSWORD_LENGTH in backend/routes/auth.js.
const MIN_PASSWORD_LENGTH = 8;

/**
 * Shared username/password form for the login and register pages. The page
 * supplies the heading and the link to the other page as children.
 */
export default function AuthForm({
  title,
  intro,
  mode,
  submitLabel,
  onSubmit,
  children,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  // Set by RequireAuth when it redirected here from a protected page.
  const from = location.state?.from;
  const redirectTo = from ? from.pathname + from.search : "/";
  const isRegister = mode === "register";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(username, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-page card" aria-labelledby="auth-title">
      <h1 id="auth-title">{title}</h1>
      <p className="auth-page-intro">{intro}</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        <label className="field">
          Username
          <input
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
        </label>
        <div className="field">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={isRegister ? MIN_PASSWORD_LENGTH : undefined}
            aria-describedby={isRegister ? "auth-password-hint" : undefined}
            required
          />
          {isRegister && (
            <span id="auth-password-hint" className="field-hint">
              At least {MIN_PASSWORD_LENGTH} characters.
            </span>
          )}
        </div>
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Please wait…" : submitLabel}
        </button>
      </form>

      <p className="auth-page-switch">{children}</p>
    </section>
  );
}

AuthForm.propTypes = {
  title: PropTypes.string.isRequired,
  intro: PropTypes.string.isRequired,
  mode: PropTypes.oneOf(["login", "register"]).isRequired,
  submitLabel: PropTypes.string.isRequired,
  onSubmit: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

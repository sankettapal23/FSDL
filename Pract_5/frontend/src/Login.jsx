import { useState } from "react";
import { LogIn, Plane, Shield, UserPlus } from "lucide-react";
import { api } from "./api";
import { useAuth } from "./AuthContext";

export default function Login() {
  const { login } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";

  function switchMode() {
    setMode(isRegister ? "login" : "register");
    setName("");
    setPassword("");
    setError("");
  }

  function fillDemo(demoEmail) {
    setMode("login");
    setEmail(demoEmail);
    setPassword("pass@123");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (isRegister && name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await api("/auth/register", {
          method: "POST",
          body: { name: name.trim(), email: email.trim(), password },
        });
      }
      await login(email.trim(), password);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-row">
          <span className="brand-icon">
            <Plane size={18} />
          </span>
          <strong>
            Travel<span>Mate</span>
          </strong>
        </div>

        <h1>{isRegister ? "Create an account" : "Sign in to Travel_Mate"}</h1>
        <p className="muted">
          {isRegister
            ? "Public registration creates a standard user account with read access."
            : "Access the protected Travel_Mate Destinations Dashboard."}
        </p>

        {!isRegister && (
          <div className="demo-box">
            <span>
              <Shield size={14} /> Demo accounts (password: <code>pass@123</code>):
            </span>
            <div className="demo-actions">
              <button type="button" onClick={() => fillDemo("admin@travelmate.com")}>
                Admin (admin@travelmate.com)
              </button>
              <button type="button" onClick={() => fillDemo("user@travelmate.com")}>
                User (user@travelmate.com)
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <label>
              Full Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@travelmate.com"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              required
            />
          </label>

          {error && <div className="message error">{error}</div>}

          <div className="form-actions">
            <button type="submit" className="btn-primary full" disabled={submitting}>
              {isRegister ? <UserPlus size={16} /> : <LogIn size={16} />}
              {submitting
                ? "Please wait..."
                : isRegister
                ? "Register & Sign In"
                : "Login"}
            </button>
          </div>
        </form>

        <p className="switch-row muted">
          {isRegister ? "Already have an account?" : "New to Travel_Mate?"}{" "}
          <button type="button" className="link-btn" onClick={switchMode}>
            {isRegister ? "Login" : "Register"}
          </button>
        </p>
      </div>
    </div>
  );
}

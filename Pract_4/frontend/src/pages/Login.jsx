import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, Shield } from "lucide-react";
import { loginUser } from "../services/auth";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginUser(email, password);
      navigate("/destinations");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail) {
    setEmail(demoEmail);
    setPassword("pass@123");
    setError("");
  }

  return (
    <main className="auth-section">
      <div className="container auth-wrap">
        <div className="auth-card">
          <small>JWT AUTHENTICATION</small>
          <h1>Sign in to TravelMate</h1>
          <p className="auth-sub">
            Sign in to view protected destinations or manage records as an Administrator.
          </p>

          <div className="demo-box">
            <span>
              <Shield size={14} /> Quick demo accounts (password: <code>pass@123</code>):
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

          <form onSubmit={handleSubmit} className="auth-form">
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
                placeholder="Enter password"
                required
              />
            </label>

            {error && <div className="api-alert error">{error}</div>}

            <button type="submit" className="btn primary full" disabled={loading}>
              <LogIn size={16} />
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Register here</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

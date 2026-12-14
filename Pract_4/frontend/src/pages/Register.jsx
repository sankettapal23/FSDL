import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { registerUser } from "../services/auth";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await registerUser(name, email, password);
      setSuccess(`${res.message} Assigned role: ${res.user.role}. Redirecting to login...`);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-section">
      <div className="container auth-wrap">
        <div className="auth-card">
          <small>CREATE ACCOUNT</small>
          <h1>Register on TravelMate</h1>
          <p className="auth-sub">
            Public registration always assigns the <strong>user</strong> role on the server.
          </p>

          <form onSubmit={handleSubmit} className="auth-form">
            <label>
              Full Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="At least 2 characters"
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
              />
            </label>

            {error && <div className="api-alert error">{error}</div>}
            {success && <div className="api-alert success">{success}</div>}

            <button type="submit" className="btn primary full" disabled={loading}>
              <UserPlus size={16} />
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>

          <p className="auth-switch">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

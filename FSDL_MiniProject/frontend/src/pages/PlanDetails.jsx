import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Dumbbell } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../AuthContext";

export default function PlanDetails() {
  const { id } = useParams();
  const { logout } = useAuth();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    api(`/plans/${encodeURIComponent(id)}`)
      .then((res) => {
        if (!cancelled) setPlan(res.data);
      })
      .catch((err) => {
        if (err.status === 401) {
          logout();
          return;
        }
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, logout]);

  return (
    <main className="container main-content">
      <Link to="/" className="btn-outline" style={{ width: "fit-content" }}>
        <ArrowLeft size={15} /> Back to Dashboard
      </Link>

      {loading && <section className="panel">Loading plan details...</section>}
      {error && <div className="message error">{error}</div>}

      {plan && (
        <section className="panel">
          <div className="card-head" style={{ marginBottom: 12 }}>
            <span className="pill">{plan.level}</span>
            <span className="duration-tag">
              <Clock size={14} /> {plan.duration_weeks} weeks
            </span>
          </div>
          <h2 style={{ margin: "0 0 8px" }}>
            <Dumbbell size={20} style={{ verticalAlign: "middle" }} /> {plan.name}
          </h2>
          <p className="muted" style={{ fontSize: "0.95rem" }}>
            {plan.description}
          </p>
          <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
            <strong>Membership Fee: ₹{Number(plan.price).toLocaleString("en-IN")}</strong>
          </div>
        </section>
      )}
    </main>
  );
}

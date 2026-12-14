import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Clock, Pencil, PlusCircle, RotateCcw, Search, Trash2 } from "lucide-react";
import { api } from "./api";
import { useAuth } from "./AuthContext";

const LEVELS = ["All", "beginner", "intermediate", "advanced"];

export default function Dashboard() {
  const { user, isAdmin, logout } = useAuth();

  const [plans, setPlans] = useState([]);
  const [summary, setSummary] = useState(null);
  const [byLevel, setByLevel] = useState([]);

  const [nameFilter, setNameFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("id");
  const [order, setOrder] = useState("asc");

  const [name, setName] = useState("");
  const [level, setLevel] = useState("beginner");
  const [durationWeeks, setDurationWeeks] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    if (nameFilter.trim()) params.set("name", nameFilter.trim());
    if (levelFilter !== "All") params.set("level", levelFilter);
    if (minPrice !== "") params.set("minPrice", minPrice);
    if (maxPrice !== "") params.set("maxPrice", maxPrice);
    if (sortBy) params.set("sortBy", sortBy);
    if (order) params.set("order", order);

    const query = params.toString();

    try {
      const [listResult, summaryResult] = await Promise.all([
        api(`/plans${query ? `?${query}` : ""}`),
        api("/plans/summary"),
      ]);
      setPlans(listResult.data || []);
      setSummary(summaryResult.summary || null);
      setByLevel(summaryResult.by_level || []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [nameFilter, levelFilter, minPrice, maxPrice, sortBy, order, logout]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPlans();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchPlans]);

  function resetForm() {
    setName("");
    setLevel("beginner");
    setDurationWeeks("");
    setPrice("");
    setDescription("");
    setEditingId(null);
  }

  function resetFilters() {
    setNameFilter("");
    setLevelFilter("All");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("id");
    setOrder("asc");
  }

  function startEdit(plan) {
    setEditingId(plan.id);
    setName(plan.name);
    setLevel(plan.level);
    setDurationWeeks(String(plan.duration_weeks));
    setPrice(String(plan.price));
    setDescription(plan.description);
    setMessage("");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    const isEditing = editingId !== null;
    try {
      const result = await api(isEditing ? `/plans/${editingId}` : "/plans", {
        method: isEditing ? "PUT" : "POST",
        body: {
          name: name.trim(),
          level,
          duration_weeks: durationWeeks === "" ? NaN : Number(durationWeeks),
          price: price === "" ? NaN : Number(price),
          description: description.trim(),
        },
      });
      setMessage(result.message || (isEditing ? "Workout plan updated" : "Workout plan created"));
      resetForm();
      await fetchPlans();
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, planName) {
    if (!window.confirm(`Are you sure you want to delete "${planName}"?`)) return;

    setMessage("");
    setError("");
    try {
      const result = await api(`/plans/${id}`, { method: "DELETE" });
      if (editingId === id) resetForm();
      setMessage(result.message || "Workout plan deleted");
      await fetchPlans();
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    }
  }

  return (
      <main className="container main-content">
        {summary && (
          <section className="summary-grid">
            <div className="panel summary-item">
              <small className="muted">TOTAL PLANS</small>
              <strong>{summary.total_plans}</strong>
            </div>
            <div className="panel summary-item">
              <small className="muted">AVERAGE FEE</small>
              <strong>₹{Math.round(summary.average_price).toLocaleString("en-IN")}</strong>
            </div>
            <div className="panel summary-item">
              <small className="muted">AVG DURATION</small>
              <strong>{summary.average_duration_weeks} weeks</strong>
            </div>
            <div className="panel summary-item">
              <small className="muted">BY LEVEL</small>
              <div className="category-pills">
                {byLevel.length ? (
                  byLevel.map((item) => (
                    <span key={item.level}>
                      {item.level}: {item.count}
                    </span>
                  ))
                ) : (
                  <span>None</span>
                )}
              </div>
            </div>
          </section>
        )}

        {message && <div className="message success">{message}</div>}
        {error && <div className="message error">{error}</div>}

        {isAdmin ? (
          <section className="panel">
            <div className="panel-head">
              <div>
                <small className="section-kicker">
                  {editingId !== null ? `EDITING PLAN #${editingId}` : "COACH / ADMIN MANAGEMENT"}
                </small>
                <h2>{editingId !== null ? "Update Workout Plan" : "Add New Workout Plan"}</h2>
              </div>
              {editingId !== null && (
                <button type="button" className="btn-outline" onClick={resetForm}>
                  Cancel Edit
                </button>
              )}
            </div>

            <form className="plan-form" onSubmit={handleSubmit}>
              <label>
                Plan Name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Core & Mobility"
                />
              </label>

              <label>
                Level
                <select value={level} onChange={(e) => setLevel(e.target.value)}>
                  <option value="beginner">beginner</option>
                  <option value="intermediate">intermediate</option>
                  <option value="advanced">advanced</option>
                </select>
              </label>

              <label>
                Duration (Weeks)
                <input
                  type="number"
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(e.target.value)}
                  placeholder="1 - 52"
                />
              </label>

              <label>
                Price (INR)
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="500 - 50000"
                />
              </label>

              <label className="span-2">
                Description
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="At least 5 characters"
                />
              </label>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={saving}>
                  <PlusCircle size={16} />
                  {saving ? "Saving..." : editingId !== null ? "Save Changes" : "Add Plan"}
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section className="panel muted-panel">
            Signed in as <strong>{user?.name}</strong> (role: <code>{user?.role}</code>). You can
            browse, filter, and sort workout plans. Admin privileges are required to add, edit, or
            delete plans.
          </section>
        )}

        <section className="panel">
          <div className="filters-row">
            <label className="search-box">
              <Search size={16} />
              <input
                type="text"
                value={nameFilter}
                onChange={(e) => setNameFilter(e.target.value)}
                placeholder="Search plans by name..."
              />
            </label>

            <div className="category-tabs">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={levelFilter === lvl ? "tab selected" : "tab"}
                  onClick={() => setLevelFilter(lvl)}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div className="sort-controls">
              <input
                type="number"
                className="mini-input"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min ₹"
              />
              <input
                type="number"
                className="mini-input"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max ₹"
              />
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="id">Sort: ID</option>
                <option value="price">Sort: Price</option>
                <option value="duration_weeks">Sort: Duration</option>
                <option value="name">Sort: Name</option>
              </select>
              <select value={order} onChange={(e) => setOrder(e.target.value)}>
                <option value="asc">Asc</option>
                <option value="desc">Desc</option>
              </select>
              <button type="button" className="btn-outline" onClick={resetFilters}>
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>

          <p className="muted result-count">
            {loading ? "Loading workout plans..." : `${plans.length} workout plans found`}
          </p>

          <div className="cards-grid">
            {plans.map((plan) => (
              <article className="course-card" key={plan.id}>
                <div className="card-head">
                  <span className="pill">{plan.level}</span>
                  <span className="duration-tag">
                    <Clock size={13} /> {plan.duration_weeks} wks
                  </span>
                </div>
                <h3>{plan.name}</h3>
                <p className="muted">{plan.description}</p>
                <div className="card-footer">
                  <strong>₹{Number(plan.price).toLocaleString("en-IN")}</strong>
                  <div className="card-buttons">
                    <Link to={`/plans/${plan.id}`} className="icon-btn" title={`View ${plan.name}`}>
                      <ArrowUpRight size={15} />
                    </Link>
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          className="icon-btn"
                          title={`Edit ${plan.name}`}
                          onClick={() => startEdit(plan)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title={`Delete ${plan.name}`}
                          onClick={() => handleDelete(plan.id, plan.name)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {!loading && plans.length === 0 && (
            <p className="muted empty-state">No workout plans match the current filters.</p>
          )}
        </section>
      </main>
  );
}

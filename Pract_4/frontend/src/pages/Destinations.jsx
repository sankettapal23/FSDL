import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, PlusCircle, RotateCcw, Lock } from "lucide-react";
import { DestinationCard } from "../components/Card";
import {
  fetchDestinations,
  fetchDestinationSummary,
  createDestination,
  updateDestination,
  deleteDestination,
} from "../api/destinations";
import { getStoredToken, getStoredUser } from "../services/auth";

const CATEGORIES = ["All", "beach", "mountain", "culture"];
const EMPTY_FORM = { name: "", category: "beach", description: "", price: "" };

export default function Destinations() {
  const [user, setUser] = useState(getStoredUser);
  const [hasToken, setHasToken] = useState(() => Boolean(getStoredToken()));

  const [nameQuery, setNameQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("id");
  const [order, setOrder] = useState("asc");

  const [destinations, setDestinations] = useState([]);
  const [summary, setSummary] = useState(null);
  const [byCategory, setByCategory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    const syncAuth = () => {
      setUser(getStoredUser());
      setHasToken(Boolean(getStoredToken()));
    };
    window.addEventListener("auth-change", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("auth-change", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  async function loadData(activeFilters) {
    if (!getStoredToken()) {
      setDestinations([]);
      setSummary(null);
      return;
    }

    setLoading(true);
    setListError("");
    try {
      const [listRes, summaryRes] = await Promise.all([
        fetchDestinations(activeFilters),
        fetchDestinationSummary(),
      ]);
      setDestinations(listRes.data);
      setSummary(summaryRes.summary);
      setByCategory(summaryRes.by_category || []);
    } catch (err) {
      setListError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!hasToken) return;
    const filters = {
      name: nameQuery,
      category,
      minPrice,
      maxPrice,
      sortBy,
      order,
    };
    const timer = setTimeout(() => {
      loadData(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [hasToken, nameQuery, category, minPrice, maxPrice, sortBy, order]);

  function resetFilters() {
    setNameQuery("");
    setCategory("All");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("id");
    setOrder("asc");
  }

  function startEdit(dest) {
    setEditingId(dest.id);
    setForm({
      name: dest.name,
      category: dest.category,
      description: dest.description || dest.desc || "",
      price: String(dest.price),
    });
    setFormError("");
    setFormSuccess("");
    window.scrollTo({ top: 340, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setSubmitting(true);

    const payload = {
      name: form.name,
      category: form.category,
      description: form.description,
      price: form.price === "" ? NaN : Number(form.price),
    };

    try {
      if (editingId !== null) {
        const updated = await updateDestination(editingId, payload);
        setFormSuccess(`Updated "${updated.name}" in SQLite.`);
        setEditingId(null);
      } else {
        const created = await createDestination(payload);
        setFormSuccess(`Created "${created.name}" (ID ${created.id}) in SQLite.`);
      }
      setForm(EMPTY_FORM);
      await loadData({ name: nameQuery, category, minPrice, maxPrice, sortBy, order });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(dest) {
    setFormError("");
    setFormSuccess("");
    try {
      await deleteDestination(dest.id);
      if (editingId === dest.id) {
        cancelEdit();
      }
      setFormSuccess(`Deleted "${dest.name}" from SQLite.`);
      await loadData({ name: nameQuery, category, minPrice, maxPrice, sortBy, order });
    } catch (err) {
      setListError(err.message);
    }
  }

  return (
    <main>
      <section className="inner-hero">
        <div className="container">
          <small>EXPLORE THE WORLD · JWT + RBAC PROTECTED</small>
          <h1>Find your next escape.</h1>
          <p>
            Protected Travel_Mate destinations stored in SQLite with JWT authentication and
            role-based access control.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {!hasToken ? (
            <div className="auth-gate">
              <Lock size={34} />
              <h2>Authentication Required</h2>
              <p>
                Destination endpoints are protected by JWT authentication. Sign in as an{" "}
                <strong>Admin</strong> or <strong>User</strong> to view destinations.
              </p>
              <div className="auth-gate-actions">
                <Link className="btn primary" to="/login">
                  Go to Login
                </Link>
                <Link className="btn-outline" to="/register">
                  Create Account
                </Link>
              </div>
            </div>
          ) : (
            <>
              {summary && (
                <div className="summary-bar">
                  <div className="summary-cards">
                    <div className="summary-card">
                      <small>TOTAL DESTINATIONS</small>
                      <strong>{summary.total_destinations}</strong>
                    </div>
                    <div className="summary-card">
                      <small>AVERAGE PRICE</small>
                      <strong>₹{Math.round(summary.average_price).toLocaleString("en-IN")}</strong>
                    </div>
                    <div className="summary-card">
                      <small>MIN / MAX PRICE</small>
                      <strong>
                        ₹{summary.minimum_price.toLocaleString("en-IN")} – ₹
                        {summary.maximum_price.toLocaleString("en-IN")}
                      </strong>
                    </div>
                    <div className="summary-card">
                      <small>BY CATEGORY</small>
                      <div className="category-counts">
                        {byCategory.length ? (
                          byCategory.map((item) => (
                            <span key={item.category}>
                              {item.category}: {item.count}
                            </span>
                          ))
                        ) : (
                          <span>None</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {isAdmin ? (
                <div className="db-form-panel">
                  <div className="db-form-head">
                    <div>
                      <small>
                        {editingId !== null ? `EDITING ID #${editingId}` : "ADMIN MANAGEMENT"}
                      </small>
                      <h2>{editingId !== null ? "Update Destination" : "Add New Destination"}</h2>
                    </div>
                    {editingId !== null && (
                      <button type="button" className="btn-outline" onClick={cancelEdit}>
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <form className="db-form" onSubmit={handleSubmit}>
                    <label>
                      Name
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g. Udaipur"
                      />
                    </label>
                    <label>
                      Category
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                      >
                        <option value="beach">beach</option>
                        <option value="mountain">mountain</option>
                        <option value="culture">culture</option>
                      </select>
                    </label>
                    <label>
                      Price (INR)
                      <input
                        type="number"
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                        placeholder="500 - 500000"
                      />
                    </label>
                    <label className="span-2">
                      Description
                      <input
                        type="text"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        placeholder="At least 5 characters..."
                      />
                    </label>
                    <div className="db-form-submit">
                      <button type="submit" className="btn primary" disabled={submitting}>
                        <PlusCircle size={16} />
                        {submitting
                          ? "Saving..."
                          : editingId !== null
                          ? "Save Changes"
                          : "Create Destination"}
                      </button>
                    </div>
                  </form>

                  {formError && <div className="api-alert error">{formError}</div>}
                  {formSuccess && <div className="api-alert success">{formSuccess}</div>}
                </div>
              ) : (
                <div className="rbac-notice">
                  Signed in as <strong>{user?.name}</strong> (role: <code>{user?.role}</code>) —
                  read-only access. Log in with an <strong>admin</strong> account to create, edit,
                  or delete destinations.
                </div>
              )}

              <div className="filters db-filters">
                <label>
                  <Search />
                  <input
                    value={nameQuery}
                    onChange={(e) => setNameQuery(e.target.value)}
                    placeholder="Filter by destination name..."
                  />
                </label>

                <div className="filter-group">
                  <SlidersHorizontal />
                  {CATEGORIES.map((cat) => (
                    <button
                      type="button"
                      className={category === cat ? "selected" : ""}
                      onClick={() => setCategory(cat)}
                      key={cat}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="filter-controls">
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
                  <select
                    className="mini-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="id">Sort: ID</option>
                    <option value="price">Sort: Price</option>
                    <option value="name">Sort: Name</option>
                    <option value="created_at">Sort: Created</option>
                  </select>
                  <select
                    className="mini-select"
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                  >
                    <option value="asc">Asc</option>
                    <option value="desc">Desc</option>
                  </select>
                  <button
                    type="button"
                    className="reset-btn"
                    onClick={resetFilters}
                    title="Reset filters"
                  >
                    <RotateCcw size={14} /> Reset
                  </button>
                </div>
              </div>

              {listError && <div className="api-alert error">{listError}</div>}

              <p className="result">
                {loading
                  ? "Loading destinations..."
                  : `${destinations.length} destinations found`}
              </p>

              <div className="grid3">
                {destinations.map((d) => (
                  <DestinationCard
                    d={d}
                    key={d.id}
                    onEdit={isAdmin ? startEdit : undefined}
                    onDelete={isAdmin ? handleDelete : undefined}
                  />
                ))}
              </div>

              {!loading && !listError && !destinations.length && (
                <div className="empty">
                  <h3>No destinations found</h3>
                  <p>Try clearing your filters or adjusting your search.</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

import { useCallback, useEffect, useState } from "react";
import { LogOut, MapPin, Pencil, Plane, PlusCircle, RotateCcw, Search, Trash2 } from "lucide-react";
import { api } from "./api";
import { useAuth } from "./AuthContext";

const CATEGORIES = ["All", "beach", "mountain", "culture"];

export default function Dashboard() {
  const { user, isAdmin, logout } = useAuth();

  const [destinations, setDestinations] = useState([]);
  const [summary, setSummary] = useState(null);
  const [byCategory, setByCategory] = useState([]);

  const [nameFilter, setNameFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("id");
  const [order, setOrder] = useState("asc");

  const [name, setName] = useState("");
  const [category, setCategory] = useState("beach");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchDestinations = useCallback(async () => {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    if (nameFilter.trim()) params.set("name", nameFilter.trim());
    if (categoryFilter !== "All") params.set("category", categoryFilter);
    if (minPrice !== "") params.set("minPrice", minPrice);
    if (maxPrice !== "") params.set("maxPrice", maxPrice);
    if (sortBy) params.set("sortBy", sortBy);
    if (order) params.set("order", order);

    const query = params.toString();

    try {
      const [listResult, summaryResult] = await Promise.all([
        api(`/destinations${query ? `?${query}` : ""}`),
        api("/destinations/summary"),
      ]);
      setDestinations(listResult.data || []);
      setSummary(summaryResult.summary || null);
      setByCategory(summaryResult.by_category || []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [nameFilter, categoryFilter, minPrice, maxPrice, sortBy, order, logout]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDestinations();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchDestinations]);

  function resetForm() {
    setName("");
    setCategory("beach");
    setDescription("");
    setPrice("");
    setEditingId(null);
  }

  function resetFilters() {
    setNameFilter("");
    setCategoryFilter("All");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("id");
    setOrder("asc");
  }

  function startEdit(dest) {
    setEditingId(dest.id);
    setName(dest.name);
    setCategory(dest.category);
    setDescription(dest.description);
    setPrice(String(dest.price));
    setMessage("");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    const isEditing = editingId !== null;
    const numericPrice = price === "" ? NaN : Number(price);

    try {
      const result = await api(
        isEditing ? `/destinations/${editingId}` : "/destinations",
        {
          method: isEditing ? "PUT" : "POST",
          body: {
            name: name.trim(),
            category,
            description: description.trim(),
            price: numericPrice,
          },
        }
      );
      setMessage(result.message || (isEditing ? "Destination updated" : "Destination created"));
      resetForm();
      await fetchDestinations();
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

  async function handleDelete(id, destName) {
    if (!window.confirm(`Are you sure you want to delete "${destName}"?`)) {
      return;
    }

    setMessage("");
    setError("");
    try {
      const result = await api(`/destinations/${id}`, { method: "DELETE" });
      if (editingId === id) {
        resetForm();
      }
      setMessage(result.message || "Destination deleted");
      await fetchDestinations();
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand-row">
            <span className="brand-icon">
              <Plane size={18} />
            </span>
            <div>
              <strong>
                Travel<span>Mate</span>
              </strong>
              <p className="muted">Destinations Management Dashboard</p>
            </div>
          </div>

          <div className="topbar-user">
            <span className="user-name">{user?.name}</span>
            <span className={isAdmin ? "badge-admin" : "badge-user"}>
              {user?.role}
            </span>
            <button type="button" className="btn-outline" onClick={logout}>
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container main-content">
        {summary && (
          <section className="summary-grid">
            <div className="panel summary-item">
              <small className="muted">TOTAL DESTINATIONS</small>
              <strong>{summary.total_destinations}</strong>
            </div>
            <div className="panel summary-item">
              <small className="muted">AVERAGE PRICE</small>
              <strong>₹{Math.round(summary.average_price).toLocaleString("en-IN")}</strong>
            </div>
            <div className="panel summary-item">
              <small className="muted">PRICE RANGE</small>
              <strong>
                ₹{summary.minimum_price.toLocaleString("en-IN")} – ₹
                {summary.maximum_price.toLocaleString("en-IN")}
              </strong>
            </div>
            <div className="panel summary-item">
              <small className="muted">BY CATEGORY</small>
              <div className="category-pills">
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
          </section>
        )}

        {message && <div className="message success">{message}</div>}
        {error && <div className="message error">{error}</div>}

        {isAdmin ? (
          <section className="panel">
            <div className="panel-head">
              <div>
                <small className="section-kicker">
                  {editingId !== null ? `EDITING ID #${editingId}` : "ADMIN MANAGEMENT"}
                </small>
                <h2>{editingId !== null ? "Update Destination" : "Add New Destination"}</h2>
              </div>
              {editingId !== null && (
                <button type="button" className="btn-outline" onClick={resetForm}>
                  Cancel Edit
                </button>
              )}
            </div>

            <form className="destination-form" onSubmit={handleSubmit}>
              <label>
                Name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Udaipur"
                />
              </label>

              <label>
                Category
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="beach">beach</option>
                  <option value="mountain">mountain</option>
                  <option value="culture">culture</option>
                </select>
              </label>

              <label>
                Price (INR)
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="500 - 500000"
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
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Save Changes"
                    : "Add Destination"}
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section className="panel muted-panel">
            Signed in as <strong>{user?.name}</strong> (role: <code>{user?.role}</code>). You can
            browse, filter, and sort destinations. Admin privileges are required to add, edit, or
            delete destinations.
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
                placeholder="Search destinations by name..."
              />
            </label>

            <div className="category-tabs">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={categoryFilter === cat ? "tab selected" : "tab"}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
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
                <option value="name">Sort: Name</option>
                <option value="created_at">Sort: Created</option>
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
            {loading ? "Loading destinations..." : `${destinations.length} destinations found`}
          </p>

          <div className="cards-grid">
            {destinations.map((dest) => (
              <article className="course-card" key={dest.id}>
                <div className="card-head">
                  <span className="pill">{dest.category}</span>
                  <span className="muted">#{dest.id}</span>
                </div>
                <h3>
                  <MapPin size={16} /> {dest.name}
                </h3>
                <p className="muted">{dest.description}</p>
                <div className="card-footer">
                  <strong>₹{Number(dest.price).toLocaleString("en-IN")}</strong>
                  {isAdmin && (
                    <div className="card-buttons">
                      <button
                        type="button"
                        className="icon-btn"
                        title={`Edit ${dest.name}`}
                        onClick={() => startEdit(dest)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title={`Delete ${dest.name}`}
                        onClick={() => handleDelete(dest.id, dest.name)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          {!loading && destinations.length === 0 && (
            <p className="muted empty-state">No destinations match the current filters.</p>
          )}
        </section>
      </main>
    </div>
  );
}

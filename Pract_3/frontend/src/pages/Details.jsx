import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Star, MapPin, Check, ArrowRight } from "lucide-react";
import { destinations as staticDestinations } from "../data";
import { fetchDestinationById } from "../api/destinations";

export default function Details() {
  const { id } = useParams();
  const staticMatch = staticDestinations.find((x) => x.id === id);

  const [d, setD] = useState(staticMatch || null);
  const [loading, setLoading] = useState(!staticMatch);
  const [error, setError] = useState("");

  useEffect(() => {
    if (staticMatch) {
      setD(staticMatch);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError("");
    fetchDestinationById(id)
      .then((item) => {
        if (!cancelled) setD(item);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, staticMatch]);

  if (loading) {
    return (
      <main className="section">
        <div className="container">
          <p>Loading destination details...</p>
        </div>
      </main>
    );
  }

  if (!d || error) {
    return (
      <main className="section">
        <div className="container">
          <h2>Not found</h2>
          {error && <p>{error}</p>}
          <Link to="/destinations">Back to destinations</Link>
        </div>
      </main>
    );
  }

  return (
    <main>
      <section className="detail-cover" style={{ backgroundImage: `url(${d.image})` }}>
        <div className="shade" />
        <div className="container detail-cover-content">
          <Link to="/destinations">
            <ArrowLeft /> All destinations
          </Link>
          <div>
            <span className="pill">{d.category}</span>
            <h1>{d.name}</h1>
            <p>
              <MapPin /> {d.country}
            </p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container detail-grid">
          <div>
            <div className="rating-line">
              <Star fill="currentColor" /> {d.rating} · Traveler favorite · {d.days} days
            </div>
            <h2>About {d.name}</h2>
            <p className="lead">{d.details || d.description}</p>
            <h3>Trip highlights</h3>
            <div className="highlights">
              {(d.high || []).map((x) => (
                <span key={x}>
                  <Check /> {x}
                </span>
              ))}
            </div>
          </div>
          <aside className="booking-card">
            <small>Starting from</small>
            <strong>
              ₹{Number(d.price).toLocaleString("en-IN")} <i>/ person</i>
            </strong>
            <p>Customize your dates, travelers and experiences.</p>
            <Link className="btn primary full" to="/booking">
              Plan this trip <ArrowRight />
            </Link>
            <small>✓ Flexible booking · 24/7 support</small>
          </aside>
        </div>
      </section>
    </main>
  );
}

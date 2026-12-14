import { Link } from "react-router-dom";
import { MapPin, Star, ArrowUpRight, Check, Clock, Pencil, Trash2 } from "lucide-react";

export function DestinationCard({ d, onEdit, onDelete }) {
  return (
    <article className="dest-card">
      <div className="pic">
        <img src={d.image} alt={d.name} />
        <span className="pill">{d.category}</span>
        <span className="rating">
          <Star size={13} fill="currentColor" /> {d.rating}
        </span>
      </div>
      <div className="card-body">
        <small>
          <MapPin size={13} /> {d.country}
        </small>
        <h3>{d.name}</h3>
        <p>{d.desc || d.description}</p>
        <div className="card-bottom">
          <strong>₹{Number(d.price).toLocaleString("en-IN")}</strong>
          <i>/ person</i>
          <div className="card-actions">
            {onEdit && (
              <button
                type="button"
                className="icon-btn"
                title={`Edit ${d.name}`}
                onClick={() => onEdit(d)}
              >
                <Pencil size={15} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="icon-btn danger"
                title={`Delete ${d.name}`}
                onClick={() => onDelete(d)}
              >
                <Trash2 size={15} />
              </button>
            )}
            <Link to={"/destinations/" + d.id} title={`View ${d.name}`}>
              <ArrowUpRight />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function PackageCard({ p }) {
  return (
    <article className="package-card">
      <div className="package-pic">
        <img src={p.image} alt={p.title} />
        <b>{p.badge}</b>
      </div>
      <div className="package-body">
        <small>{p.destination}</small>
        <h3>{p.title}</h3>
        <span className="duration">
          <Clock size={14} /> {p.days}
        </span>
        <div className="features">
          {p.features.map((x) => (
            <span key={x}>
              <Check size={13} /> {x}
            </span>
          ))}
        </div>
        <div className="package-bottom">
          <div>
            <em>Starting from</em>
            <strong>₹{p.price.toLocaleString("en-IN")}</strong>
            <del>₹{p.old.toLocaleString("en-IN")}</del>
          </div>
          <Link to="/booking">Book →</Link>
        </div>
      </div>
    </article>
  );
}

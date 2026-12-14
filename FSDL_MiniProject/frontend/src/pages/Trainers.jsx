import { Award, Clock, MapPin } from "lucide-react";

const TRAINERS = [
  { name: "Rohan Deshmukh", specialty: "Strength & Powerlifting", exp: "8 yrs experience", shift: "6:00 AM – 12:00 PM" },
  { name: "Sneha Kulkarni", specialty: "HIIT & Fat Loss", exp: "6 yrs experience", shift: "7:00 AM – 2:00 PM" },
  { name: "Vikram Joshi", specialty: "Mobility & Yoga", exp: "7 yrs experience", shift: "4:00 PM – 9:30 PM" },
];

const FACILITIES = [
  "Olympic Squat Racks & Calibrated Plates",
  "Cardio Zone (Treadmills, Rowers, Assault Bikes)",
  "Functional Turf, Sleds & Kettlebells",
  "Locker Rooms, Showers & InBody Scan",
];

export default function Trainers() {
  return (
    <main className="container main-content">
      <section className="panel">
        <small className="section-kicker">COACHES &amp; GYM INFO</small>
        <h2 style={{ margin: "4px 0 6px" }}>Certified Trainers &amp; Facilities</h2>
        <p className="muted" style={{ margin: 0 }}>
          Open Monday – Saturday: 5:30 AM to 10:30 PM · Sunday: 7:00 AM to 1:00 PM
        </p>
      </section>

      <div className="cards-grid">
        {TRAINERS.map((t) => (
          <article className="course-card" key={t.name}>
            <div className="card-head">
              <span className="pill">
                <Award size={12} /> {t.exp}
              </span>
              <span className="duration-tag">
                <Clock size={13} /> {t.shift}
              </span>
            </div>
            <h3>{t.name}</h3>
            <p className="muted">Specialty: {t.specialty}</p>
          </article>
        ))}
      </div>

      <section className="panel">
        <small className="section-kicker">GYM FACILITIES</small>
        <h3 style={{ margin: "6px 0 12px" }}>
          <MapPin size={16} style={{ verticalAlign: "middle" }} /> FitPulse Main Arena
        </h3>
        <div className="category-pills">
          {FACILITIES.map((f) => (
            <span key={f}>{f}</span>
          ))}
        </div>
      </section>
    </main>
  );
}

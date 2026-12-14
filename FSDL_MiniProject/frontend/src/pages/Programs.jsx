import { Calendar, CheckCircle2, Flame } from "lucide-react";

const PROGRAMS = [
  {
    name: "Push / Pull / Legs (PPL)",
    days: "6 Days / Week",
    focus: "Muscle Hypertrophy",
    schedule: [
      "Mon & Thu (Push): Bench Press, Overhead Press, Incline Dumbbell, Tricep Dips",
      "Tue & Fri (Pull): Pull-Ups, Barbell Rows, Face Pulls, Bicep Curls",
      "Wed & Sat (Legs): Back Squat, Romanian Deadlift, Leg Press, Calf Raises",
    ],
  },
  {
    name: "Upper / Lower Strength",
    days: "4 Days / Week",
    focus: "Strength & Balance",
    schedule: [
      "Mon & Thu (Upper): Barbell Bench, Bent-Over Row, Lateral Raises, Chin-Ups",
      "Tue & Fri (Lower): Squat, Deadlift, Walking Lunges, Hanging Leg Raises",
    ],
  },
  {
    name: "Full Body Foundation",
    days: "3 Days / Week",
    focus: "Beginners & Fat Loss",
    schedule: [
      "Mon / Wed / Fri: Goblet Squat, Push-Ups, Lat Pulldown, Dumbbell Press, Plank",
      "Tue / Thu: 25 min brisk incline walk or cycling + mobility stretching",
    ],
  },
];

export default function Programs() {
  return (
    <main className="container main-content">
      <section className="panel">
        <small className="section-kicker">TRAINING SPLITS</small>
        <h2 style={{ margin: "4px 0 6px" }}>Weekly Gym Workout Programs</h2>
        <p className="muted" style={{ margin: 0 }}>
          Structured weekly routines designed for beginners, hypertrophy, and strength athletes.
        </p>
      </section>

      <div className="cards-grid">
        {PROGRAMS.map((prog) => (
          <article className="course-card" key={prog.name}>
            <div className="card-head">
              <span className="pill">
                <Calendar size={12} /> {prog.days}
              </span>
              <span className="duration-tag">
                <Flame size={13} /> {prog.focus}
              </span>
            </div>
            <h3>{prog.name}</h3>
            <ul className="program-list">
              {prog.schedule.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={14} /> <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </main>
  );
}

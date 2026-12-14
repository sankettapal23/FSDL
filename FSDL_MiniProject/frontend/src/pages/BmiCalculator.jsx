import { useState } from "react";
import { Activity } from "lucide-react";

export default function BmiCalculator() {
  const [weight, setWeight] = useState("70");
  const [height, setHeight] = useState("175");
  const [goal, setGoal] = useState("maintain");

  const w = Number(weight);
  const hMeters = Number(height) / 100;
  const valid = w > 0 && hMeters > 0;
  const bmi = valid ? (w / (hMeters * hMeters)).toFixed(1) : null;

  let category = "";
  if (bmi !== null) {
    const val = Number(bmi);
    if (val < 18.5) category = "Underweight";
    else if (val < 25) category = "Normal weight";
    else if (val < 30) category = "Overweight";
    else category = "Obese";
  }

  const maintenanceCalories = valid ? Math.round(w * 31) : 0;
  const targetCalories =
    goal === "cut"
      ? maintenanceCalories - 400
      : goal === "bulk"
      ? maintenanceCalories + 350
      : maintenanceCalories;

  return (
    <main className="container main-content">
      <section className="panel">
        <small className="section-kicker">FITNESS METRICS</small>
        <h2 style={{ margin: "4px 0 6px" }}>BMI &amp; Daily Calorie Estimator</h2>
        <p className="muted" style={{ margin: 0 }}>
          Enter your weight and height to check your BMI category and estimated daily calorie target.
        </p>

        <div className="plan-form" style={{ marginTop: 18 }}>
          <label>
            Weight (kg)
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              min="20"
              max="300"
            />
          </label>
          <label>
            Height (cm)
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              min="100"
              max="250"
            />
          </label>
          <label>
            Fitness Goal
            <select value={goal} onChange={(e) => setGoal(e.target.value)}>
              <option value="cut">Fat Loss (-400 kcal)</option>
              <option value="maintain">Maintain Weight</option>
              <option value="bulk">Lean Muscle Gain (+350 kcal)</option>
            </select>
          </label>
        </div>
      </section>

      {valid && (
        <section className="summary-grid">
          <div className="panel summary-item">
            <small className="muted">YOUR BMI</small>
            <strong>{bmi}</strong>
          </div>
          <div className="panel summary-item">
            <small className="muted">CATEGORY</small>
            <strong>{category}</strong>
          </div>
          <div className="panel summary-item">
            <small className="muted">TARGET CALORIES</small>
            <strong>{targetCalories} kcal / day</strong>
          </div>
          <div className="panel summary-item">
            <small className="muted">SUGGESTED PROTEIN</small>
            <strong>
              <Activity size={16} style={{ verticalAlign: "middle" }} /> {Math.round(w * 1.8)} g / day
            </strong>
          </div>
        </section>
      )}
    </main>
  );
}

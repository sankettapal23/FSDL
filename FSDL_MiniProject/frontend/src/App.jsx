import { NavLink, Route, Routes } from "react-router-dom";
import { Dumbbell, LogOut } from "lucide-react";
import { useAuth } from "./AuthContext";
import Dashboard from "./Dashboard";
import Login from "./Login";
import Programs from "./pages/Programs";
import BmiCalculator from "./pages/BmiCalculator";
import Trainers from "./pages/Trainers";
import PlanDetails from "./pages/PlanDetails";

export default function App() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand-row">
            <span className="brand-icon">
              <Dumbbell size={18} />
            </span>
            <div>
              <strong>
                Fit<span>Pulse</span>
              </strong>
              <p className="muted">Gym &amp; Workout Tracker</p>
            </div>
          </div>

          <nav className="topnav">
            <NavLink end to="/" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
              Dashboard
            </NavLink>
            <NavLink to="/programs" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
              Programs
            </NavLink>
            <NavLink to="/bmi" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
              BMI &amp; Calories
            </NavLink>
            <NavLink to="/trainers" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
              Trainers
            </NavLink>
          </nav>

          <div className="topbar-user">
            <span className="user-name">{user?.name}</span>
            <span className={isAdmin ? "badge-admin" : "badge-user"}>{user?.role}</span>
            <button type="button" className="btn-outline" onClick={logout}>
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/bmi" element={<BmiCalculator />} />
        <Route path="/trainers" element={<Trainers />} />
        <Route path="/plans/:id" element={<PlanDetails />} />
      </Routes>
    </div>
  );
}

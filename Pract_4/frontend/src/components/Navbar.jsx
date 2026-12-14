import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, Plane, LogOut } from "lucide-react";
import { getStoredUser, logoutUser } from "../services/auth";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(getStoredUser);
  const navigate = useNavigate();

  useEffect(() => {
    const syncAuth = () => setUser(getStoredUser());
    window.addEventListener("auth-change", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("auth-change", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  function handleLogout() {
    logoutUser();
    setOpen(false);
    navigate("/login");
  }

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <b>
            <Plane size={18} />
          </b>
          Travel<span>Mate</span>
        </Link>
        <button className="mobile" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "nav open" : "nav"}>
          <NavLink end to="/" onClick={() => setOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/destinations" onClick={() => setOpen(false)}>
            Destinations
          </NavLink>
          <NavLink to="/packages" onClick={() => setOpen(false)}>
            Packages
          </NavLink>
          <NavLink to="/about" onClick={() => setOpen(false)}>
            About
          </NavLink>
          {user ? (
            <div className="nav-user">
              <span className={`role-badge ${user.role}`}>
                {user.name} ({user.role})
              </span>
              <button type="button" className="logout-btn" onClick={handleLogout}>
                <LogOut size={14} /> Logout
              </button>
            </div>
          ) : (
            <div className="nav-user">
              <NavLink to="/login" onClick={() => setOpen(false)}>
                Login
              </NavLink>
              <Link className="book" to="/register" onClick={() => setOpen(false)}>
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

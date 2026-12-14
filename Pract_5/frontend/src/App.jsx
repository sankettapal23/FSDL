import { useAuth } from "./AuthContext";
import Dashboard from "./Dashboard";
import Login from "./Login";

export default function App() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Dashboard /> : <Login />;
}

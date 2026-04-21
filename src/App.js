import "./App.css";
import { useState, useEffect } from "react";
import LoginPage from "./pages/LoginPage";
import TeacherDashboard from "./pages/TeacherDashboard";
import StudentPage from "./pages/StudentPage";

const AUTH_KEY = "classnova_auth";

function App() {
  const [auth, setAuth]   = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(AUTH_KEY));
      if (stored?.role) setAuth(stored);
    } catch {}
    setReady(true);
  }, []);

  const login = (authData) => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(authData));
    setAuth(authData);
  };

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    setAuth(null);
  };

  if (!ready) return null;
  if (!auth)                 return <LoginPage onLogin={login} />;
  if (auth.role === "teacher") return <TeacherDashboard onLogout={logout} />;
  return <StudentPage auth={auth} onLogout={logout} />;
}

export default App;
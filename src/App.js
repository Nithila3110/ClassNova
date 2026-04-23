import "./App.css";
import { useState, useEffect } from "react";
import LoginPage from "./pages/LoginPage";
import TeacherDashboard from "./pages/TeacherDashboard";
import StudentPage from "./pages/StudentPage";

const AUTH_KEY  = "classnova_auth";
const THEME_KEY = "classnova_theme";

function App() {
  const [auth,  setAuth]  = useState(null);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(AUTH_KEY));
      if (stored?.role) setAuth(stored);
    } catch {}

    const savedTheme = localStorage.getItem(THEME_KEY) || "light";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);

    setReady(true);
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem(THEME_KEY, next);
    document.documentElement.setAttribute("data-theme", next);
  };

  const login = (authData) => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(authData));
    setAuth(authData);
  };

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    setAuth(null);
  };

  if (!ready) return null;
  if (!auth)                 return <LoginPage onLogin={login} theme={theme} toggleTheme={toggleTheme} />;
  if (auth.role === "teacher") return <TeacherDashboard onLogout={logout} theme={theme} toggleTheme={toggleTheme} />;
  return <StudentPage auth={auth} onLogout={logout} theme={theme} toggleTheme={toggleTheme} />;
}

export default App;
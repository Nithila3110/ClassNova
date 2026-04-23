import React from "react";
import { ClassNovaLogo, TeacherIcon } from "../components/Icons";
import Dashboard   from "../components/Dashboard";
import StudentList from "../components/StudentList";
import CreatePoll  from "../components/CreatePoll";
import PollResults from "../components/PollResults";
import PulseInsight       from "../components/PulseInsight";
import ImpactBanner       from "../components/ImpactBanner";
import { TeacherSessionCode } from "../components/SessionCode";

function TeacherDashboard({ onLogout, theme, toggleTheme }) {
  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo">
            <ClassNovaLogo size={22} />
          </div>
          <div>
            <div className="header-title">ClassNova</div>
            <div className="header-subtitle">Teacher Dashboard</div>
          </div>
        </div>

        {/* Session Code — live Firestore backed */}
        <TeacherSessionCode />

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div className="header-role-badge teacher-badge">
            <TeacherIcon size={14} />
            <span>Teacher</span>
          </div>
          <div className="header-status">
            <span className="dot" />
            <span>Live Session</span>
          </div>
          {/* Theme toggle */}
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <button className="logout-btn" onClick={onLogout}>Sign Out</button>
        </div>
      </header>

      <main className="app-main">
        {/* Impact Banner — for judges */}
        <ImpactBanner />

        {/* ClassNova Pulse — AI Insight Engine (spans full width) */}
        <div style={{ marginBottom: "18px" }}>
          <PulseInsight />
        </div>

        <div className="main-grid">
          <div className="card"><Dashboard /></div>
          <div className="card"><StudentList /></div>
          <div className="card"><CreatePoll /></div>
          <div className="card"><PollResults /></div>
        </div>
      </main>
    </div>
  );
}

export default TeacherDashboard;

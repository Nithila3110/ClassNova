import React from "react";
import { ClassNovaLogo, TeacherIcon } from "../components/Icons";
import Dashboard   from "../components/Dashboard";
import StudentList from "../components/StudentList";
import CreatePoll  from "../components/CreatePoll";
import PollResults from "../components/PollResults";

function TeacherDashboard({ onLogout }) {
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
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div className="header-role-badge teacher-badge">
            <TeacherIcon size={14} />
            <span>Teacher</span>
          </div>
          <div className="header-status">
            <span className="dot" />
            <span>Live Session</span>
          </div>
          <button className="logout-btn" onClick={onLogout}>Sign Out</button>
        </div>
      </header>

      <main className="app-main">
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

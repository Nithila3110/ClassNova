import React, { useState, useEffect } from "react";
import { collection, addDoc } from "firebase/firestore";
import { ClassNovaLogo, StudentIcon } from "../components/Icons";
import StudentPoll from "../components/StudentPoll";
import { db } from "../firebase";

const MS_24H = 24 * 60 * 60 * 1000;

function getAttendanceTs(name) {
  try {
    const raw = localStorage.getItem(`classnova_attended_${name?.trim().toLowerCase()}`);
    return raw ? parseInt(raw, 10) : null;
  } catch { return null; }
}

function formatNextReset(ts) {
  const resetAt = new Date(ts + MS_24H);
  return resetAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function StudentPage({ auth, onLogout }) {
  const [attended, setAttended] = useState(false);
  const [attendedTs, setAttendedTs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const ts = getAttendanceTs(auth.name);
    if (ts && Date.now() - ts < MS_24H) {
      setAttended(true);
      setAttendedTs(ts);
    }
  }, [auth.name]);

  const markAttendance = async () => {
    setLoading(true);
    try {
      await addDoc(collection(db, "attendance"), {
        name: auth.name,
        time: new Date(),
      });
      const now = Date.now();
      localStorage.setItem(
        `classnova_attended_${auth.name?.trim().toLowerCase()}`,
        String(now)
      );
      setAttended(true);
      setAttendedTs(now);
      showToast(`Welcome, ${auth.name}! Attendance marked ✓`);
    } catch {
      showToast("Failed to mark attendance. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo">
            <ClassNovaLogo size={22} />
          </div>
          <div>
            <div className="header-title">ClassNova</div>
            <div className="header-subtitle">Student View</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div className="header-role-badge student-badge">
            <StudentIcon size={14} />
            <span>{auth.name}</span>
          </div>
          <button className="logout-btn" onClick={onLogout}>Sign Out</button>
        </div>
      </header>

      <main className="app-main">
        <div className="student-layout">

          {/* Attendance Card */}
          <div className="card student-attendance-card">
            <div className="card-header">
              <div className="card-icon-wrap attendance">
                <StudentIcon size={18} />
              </div>
              <div>
                <div className="card-title">Today's Attendance</div>
                <div className="card-meta">Hello, {auth.name}!</div>
              </div>
              {attended && (
                <div className="card-badge live" style={{ marginLeft: "auto" }}>Checked In</div>
              )}
            </div>

            {attended ? (
              <div className="attendance-success">
                <div className="attendance-success-icon">✅</div>
                <p className="attendance-success-text">
                  You're all set — attendance recorded for today's session.
                </p>
                {attendedTs && (
                  <div className="attendance-reset-info">
                    <span>Resets at</span>
                    <strong>{formatNextReset(attendedTs)}</strong>
                    <span>tomorrow</span>
                  </div>
                )}
              </div>
            ) : (
              <>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "18px" }}>
                  Click the button below to mark your attendance.
                  This resets every 24 hours — you only need to do it once per day.
                </p>
                <button className="btn-primary" onClick={markAttendance} disabled={loading}>
                  {loading ? "Marking…" : "Mark My Attendance"}
                </button>
              </>
            )}
          </div>

          {/* Polls Card */}
          <div className="card">
            <StudentPoll studentName={auth.name} />
          </div>

        </div>
      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default StudentPage;

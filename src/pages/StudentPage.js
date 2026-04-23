import React, { useState, useEffect, useRef } from "react";
import {
  collection, addDoc, onSnapshot, query, orderBy, limit,
} from "firebase/firestore";
import { ClassNovaLogo, StudentIcon } from "../components/Icons";
import StudentPoll from "../components/StudentPoll";
import { db } from "../firebase";


/** Returns the 8am start of today as ms timestamp */
function todayStart() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0, 0, 0).getTime();
}

/** Returns the 6pm end of today as ms timestamp */
function todayEnd() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0, 0, 0).getTime();
}

/** True if current time is between 8am and 6pm */
function isSessionActive() {
  const now = Date.now();
  return now >= todayStart() && now <= todayEnd();
}


function getAttendanceTs(name) {
  try {
    const raw = localStorage.getItem(`classnova_attended_${name?.trim().toLowerCase()}`);
    return raw ? parseInt(raw, 10) : null;
  } catch { return null; }
}

function StudentPage({ auth, onLogout, theme, toggleTheme }) {
  const [attended,    setAttended]    = useState(false);
  const [attendedTs,  setAttendedTs]  = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [toast,       setToast]       = useState(null);
  const [nudge,       setNudge]       = useState(null);
  const nudgeTimerRef = useRef(null);
  const lastPulseRef  = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const ts = getAttendanceTs(auth.name);
    // Show attended only if they marked during today's session window (8am–6pm)
    if (ts && ts >= todayStart() && ts <= todayEnd()) {
      setAttended(true);
      setAttendedTs(ts);
    }
  }, [auth.name]);

  // 🔔 Listen for teacher nudge pulses
  useEffect(() => {
    const q = query(
      collection(db, "pulses"),
      orderBy("createdAt", "desc"),
      limit(1)
    );
    const unsub = onSnapshot(q, (snap) => {
      if (snap.empty) return;
      const latest = snap.docs[0];
      const id = latest.id;
      if (id === lastPulseRef.current) return; // already shown
      lastPulseRef.current = id;

      const data = latest.data();
      const ts = data.createdAt?.seconds
        ? data.createdAt.seconds * 1000
        : new Date(data.createdAt).getTime();

      // Only show nudges from the last 30 seconds
      if (Date.now() - ts > 30000) return;

      setNudge(data.message || "Your teacher says: join the poll now! 📢");
      clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = setTimeout(() => setNudge(null), 7000);
    });
    return () => { unsub(); clearTimeout(nudgeTimerRef.current); };
  }, []);

  const markAttendance = async () => {
    setLoading(true);
    try {
      await addDoc(collection(db, "attendance"), {
        name: auth.name,
        time: new Date(),
        sessionCode: auth.sessionCode || "",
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
      {/* Teacher nudge banner */}
      {nudge && <div className="student-nudge-banner">{nudge}</div>}

      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo"><ClassNovaLogo size={22} /></div>
          <div>
            <div className="header-title">ClassNova</div>
            <div className="header-subtitle">Student View</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div className="header-role-badge student-badge">
            <StudentIcon size={14} />
            <span>{auth.name}</span>
          </div>
          {auth.sessionCode && (
            <div style={{
              fontSize: "0.7rem", fontWeight: 700,
              color: "var(--code-text)",
              background: "var(--code-bg)",
              border: "1px solid var(--code-border)",
              padding: "3px 9px", borderRadius: "8px",
              letterSpacing: "0.1em",
              fontFamily: "monospace",
            }}>
              #{auth.sessionCode}
            </div>
          )}
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to Light" : "Switch to Dark"}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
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
                    <strong>8:00 AM</strong>
                    <span>tomorrow</span>
                  </div>
                )}
              </div>
            ) : isSessionActive() ? (
              <>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "18px" }}>
                  Click the button below to mark your attendance for today's class.
                </p>
                <button className="btn-primary" onClick={markAttendance} disabled={loading}>
                  {loading ? "Marking…" : "Mark My Attendance"}
                </button>
              </>
            ) : (
              <div className="attendance-success">
                <div className="attendance-success-icon">🕐</div>
                <p className="attendance-success-text">
                  The session window is <strong>8:00 AM – 6:00 PM</strong>.<br />
                  Attendance marking is only available during class hours.
                </p>
                <div className="attendance-reset-info">
                  <span>Opens at</span>
                  <strong>8:00 AM</strong>
                  <span>tomorrow</span>
                </div>
              </div>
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

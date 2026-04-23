import React, { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

/**
 * Returns the 8am and 6pm timestamps for today (local time).
 * "Today" = any checkin between 08:00 and 18:00 of the current calendar day.
 */
function todayWindow() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0, 0, 0);
  const end   = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0, 0, 0);
  return { start: start.getTime(), end: end.getTime() };
}

/** Group ALL attendance records by date for History tab */
function groupByDate(list) {
  const map = {};
  list.forEach((s) => {
    const ts = s.time?.seconds ? s.time.seconds * 1000 : null;
    if (!ts) return;
    const dateKey = new Date(ts).toLocaleDateString([], {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    if (!map[dateKey]) map[dateKey] = [];
    map[dateKey].push(s);
  });

  return Object.entries(map).sort((a, b) => {
    const aMs = a[1][0].time?.seconds * 1000;
    const bMs = b[1][0].time?.seconds * 1000;
    return bMs - aMs;
  });
}

function Dashboard() {
  const [allStudents, setAllStudents] = useState([]);  // every record ever
  const [pollCount,   setPollCount]   = useState(0);
  const [engagement,  setEngagement]  = useState(0);
  const [topStudent,  setTopStudent]  = useState("");
  const [sessionStart] = useState(Date.now());
  const [elapsed,      setElapsed]    = useState("0m");
  const [tab, setTab] = useState("today");

  // 🔥 Real-time attendance — ALL records (no sessionId filter, show full history)
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "attendance"), (snapshot) => {
      setAllStudents(snapshot.docs.map((doc) => doc.data()));
    });
    return () => unsub();
  }, []);

  // 🔥 Real-time poll count
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "polls"), (s) =>
      setPollCount(s.size)
    );
    return () => unsub();
  }, []);

  // 🔥 Engagement + Top Student (based on today's students)
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "responses"), (snapshot) => {
      const responseCount = snapshot.size;
      const attendanceCount = todayStudents.length;

      const score =
        attendanceCount === 0
          ? 0
          : Math.round((responseCount / attendanceCount) * 100);
      setEngagement(score);

      const countMap = {};
      snapshot.docs.forEach((doc) => {
        const name = doc.data().name;
        countMap[name] = (countMap[name] || 0) + 1;
      });

      let top = "";
      let max = 0;
      for (let name in countMap) {
        if (countMap[name] > max) { max = countMap[name]; top = name; }
      }
      setTopStudent(top);
    });
    return () => unsub();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allStudents]);

  // ⏱ Session timer
  useEffect(() => {
    const tick = () => {
      const mins = Math.floor((Date.now() - sessionStart) / 60000);
      const hrs  = Math.floor(mins / 60);
      setElapsed(hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m`);
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [sessionStart]);

  // ── Derived: today's 8am–6pm window ─────────────────────────────────────
  const { start: dayStart, end: dayEnd } = todayWindow();

  const todayStudents = allStudents.filter((s) => {
    const t = s.time?.seconds ? s.time.seconds * 1000
      : s.time ? new Date(s.time).getTime() : 0;
    return t >= dayStart && t <= dayEnd;
  });

  const uniqueCount   = new Set(todayStudents.map((s) => s.name?.trim().toLowerCase())).size;
  const totalCheckIns = todayStudents.length;

  const now     = Date.now();
  const buckets = Array.from({ length: 5 }, (_, i) => {
    const from = now - (5 - i) * 60000;
    const to   = now - (4 - i) * 60000;
    return todayStudents.filter((s) => {
      const t = s.time?.seconds ? s.time.seconds * 1000 : 0;
      return t >= from && t < to;
    }).length;
  });

  const maxBucket = Math.max(...buckets, 1);
  const grouped   = groupByDate(allStudents);   // History = all records by date

  return (
    <>
      {/* Header */}
      <div className="card-header" style={{ marginBottom: "14px" }}>
        <div className="card-icon-wrap dashboard">📋</div>
        <div>
          <div className="card-title">Session Overview</div>
          <div className="card-meta">Live attendance metrics</div>
        </div>

        {/* LIVE indicator */}
        <div style={{ marginLeft: "auto", fontWeight: "bold", color: "var(--green)" }}>
          ● LIVE
        </div>

        <div className="card-tabs">
          <button
            className={`card-tab ${tab === "today" ? "active" : ""}`}
            onClick={() => setTab("today")}
          >
            Today
          </button>
          <button
            className={`card-tab ${tab === "history" ? "active" : ""}`}
            onClick={() => setTab("history")}
          >
            History
          </button>
        </div>
      </div>

      {tab === "today" && (
        <>
          {/* Window info */}
          <div style={{
            fontSize: "0.7rem", color: "var(--text-muted)",
            marginBottom: "12px", display: "flex", alignItems: "center", gap: "5px",
          }}>
            <span>🕗</span>
            <span>Showing check-ins between <strong style={{ color: "var(--text-secondary)" }}>8:00 AM – 6:00 PM</strong> today</span>
          </div>

          {/* Metrics */}
          <div className="metrics-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr" }}>
            <div className="metric-block">
              <div className="metric-number">{uniqueCount}</div>
              <div className="metric-label">Students</div>
            </div>
            <div className="metric-block">
              <div className="metric-number">{totalCheckIns}</div>
              <div className="metric-label">Check-ins</div>
            </div>
            <div className="metric-block">
              <div className="metric-number">{pollCount}</div>
              <div className="metric-label">Polls</div>
            </div>
            <div className="metric-block">
              <div className="metric-number">{engagement}%</div>
              <div className="metric-label">Engagement</div>
            </div>
          </div>

          {/* Most active */}
          <p style={{ margin: "10px 0", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
            🔥 Most Active: <strong>{topStudent || "N/A"}</strong>
          </p>

          {/* Activity graph */}
          <div style={{ display: "flex", gap: "5px", height: "40px", alignItems: "flex-end" }}>
            {buckets.map((val, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${Math.max((val / maxBucket) * 100, 8)}%`,
                  background: val > 0 ? "var(--accent)" : "var(--border)",
                  borderRadius: "4px",
                  transition: "height 0.4s ease",
                }}
              />
            ))}
          </div>

          {/* Session duration */}
          <div style={{ marginTop: "10px", fontSize: "0.82rem", color: "var(--text-secondary)" }}>
            Session Duration: <b style={{ color: "var(--text-primary)" }}>{elapsed}</b>
          </div>

          {/* Empty state */}
          {totalCheckIns === 0 && (
            <div className="empty-state" style={{ marginTop: "10px" }}>
              <span className="empty-state-icon">🎓</span>
              <p>No check-ins yet today (8am–6pm) — session not started.</p>
            </div>
          )}
        </>
      )}

      {tab === "history" && (
        <div style={{ maxHeight: "300px", overflowY: "auto", paddingRight: "4px" }}>
          {grouped.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">📅</span>
              <p>No history yet.</p>
            </div>
          ) : (
            grouped.map(([date, records]) => (
              <div key={date} style={{ marginBottom: "16px" }}>
                <div style={{
                  fontSize: "0.72rem", fontWeight: 700,
                  color: "var(--accent)",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  marginBottom: "6px",
                  padding: "4px 8px",
                  background: "var(--accent-soft)",
                  border: "1px solid var(--accent-border)",
                  borderRadius: "7px",
                  display: "inline-block",
                }}>
                  {date}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                  {records.map((r, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.83rem",
                        padding: "7px 10px",
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        color: "var(--text-primary)",
                      }}
                    >
                      <span style={{ fontWeight: 500 }}>{r.name}</span>
                      <span style={{ color: "var(--text-muted)", fontVariantNumeric: "tabular-nums" }}>
                        {new Date(r.time.seconds * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </>
  );
}

export default Dashboard;
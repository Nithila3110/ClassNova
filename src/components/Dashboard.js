import React, { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";



/** Group attendance records by local date string */
function groupByDate(list) {
  const map = {};
  list.forEach((s) => {
    const ts = s.time?.seconds ? s.time.seconds * 1000 : null;
    if (!ts) return;
    const dateKey = new Date(ts).toLocaleDateString([], {
      weekday: "short", year: "numeric", month: "short", day: "numeric",
    });
    if (!map[dateKey]) map[dateKey] = [];
    map[dateKey].push(s);
  });
  // Sort dates descending (most recent first)
  return Object.entries(map).sort((a, b) => {
    const aMs = a[1][0].time?.seconds * 1000;
    const bMs = b[1][0].time?.seconds * 1000;
    return bMs - aMs;
  });
}

function Dashboard() {
  const [students, setStudents] = useState([]);
  const [pollCount, setPollCount] = useState(0);
  const [sessionStart] = useState(Date.now());
  const [elapsed, setElapsed] = useState("0m");
  const [tab, setTab] = useState("today"); // "today" | "history"

  useEffect(() => {
    const u1 = onSnapshot(collection(db, "attendance"), (s) => {
      setStudents(s.docs.map((d) => d.data()));
    });
    const u2 = onSnapshot(collection(db, "polls"), (s) => setPollCount(s.size));
    return () => { u1(); u2(); };
  }, []);

  useEffect(() => {
    const tick = () => {
      const mins = Math.floor((Date.now() - sessionStart) / 60000);
      const hrs = Math.floor(mins / 60);
      setElapsed(hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m`);
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [sessionStart]);

  const uniqueCount = new Set(students.map((s) => s.name?.trim().toLowerCase())).size;
  const totalCheckIns = students.length;

  const recentCount = students.filter((s) => {
    const t = s.time?.seconds * 1000;
    return t && Date.now() - t < 10 * 60 * 1000;
  }).length;

  const now = Date.now();
  const buckets = Array.from({ length: 5 }, (_, i) => {
    const from = now - (5 - i) * 60000;
    const to = now - (4 - i) * 60000;
    return students.filter((s) => {
      const t = s.time?.seconds * 1000;
      return t && t >= from && t < to;
    }).length;
  });
  const maxBucket = Math.max(...buckets, 1);

  const grouped = groupByDate(students);

  return (
    <>
      {/* Header row with tabs */}
      <div className="card-header" style={{ marginBottom: "14px" }}>
        <div className="card-icon-wrap dashboard">📋</div>
        <div>
          <div className="card-title">Session Overview</div>
          <div className="card-meta">Live attendance metrics</div>
        </div>
        <div className="card-tabs" style={{ marginLeft: "auto" }}>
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

      {/* ── TODAY TAB ── */}
      {tab === "today" && (
        <>
          <div className="metrics-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", marginBottom: "18px" }}>
            <div className="metric-block">
              <div className="metric-number">{uniqueCount}</div>
              <div className="metric-label">Unique Students</div>
            </div>
            <div className="metric-block">
              <div className="metric-number">{totalCheckIns}</div>
              <div className="metric-label">Total Check-ins</div>
            </div>
            <div className="metric-block">
              <div className="metric-number">{pollCount}</div>
              <div className="metric-label">Polls Created</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)", fontWeight: 500 }}>
              Check-ins · last 5 min
            </span>
            <span style={{ fontSize: "0.72rem", fontWeight: 600, color: recentCount > 0 ? "var(--green)" : "var(--text-muted)" }}>
              {recentCount} recent
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "flex-end", gap: "5px", height: "40px", marginBottom: "16px" }}>
            {buckets.map((val, i) => (
              <div key={i} style={{
                flex: 1,
                height: `${Math.max((val / maxBucket) * 100, 8)}%`,
                background: val > 0 ? "var(--text-primary)" : "var(--border)",
                borderRadius: "4px",
                transition: "height 0.5s ease",
                opacity: 0.4 + (i / buckets.length) * 0.6,
              }} />
            ))}
          </div>

          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "10px 13px",
            background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "10px",
            fontSize: "0.8rem",
          }}>
            <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>Session duration</span>
            <span style={{ color: "var(--text-primary)", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
              {elapsed}
            </span>
          </div>

          {totalCheckIns === 0 && (
            <div style={{ textAlign: "center", padding: "16px 0 4px", fontSize: "0.82rem", color: "var(--text-muted)" }}>
              Waiting for students to check in…
            </div>
          )}
        </>
      )}

      {/* ── HISTORY TAB ── */}
      {tab === "history" && (
        <div style={{ maxHeight: "280px", overflowY: "auto", paddingRight: "3px" }}>
          {grouped.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">📅</span>
              <p>No attendance records yet.</p>
            </div>
          ) : (
            grouped.map(([date, records]) => {
              const uniqueDay = new Set(records.map((r) => r.name?.trim().toLowerCase())).size;
              return (
                <div key={date} style={{ marginBottom: "16px" }}>
                  {/* Date header */}
                  <div style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "6px 10px",
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                    marginBottom: "6px",
                  }}>
                    <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-primary)" }}>
                      {date}
                    </span>
                    <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600 }}>
                      {uniqueDay} student{uniqueDay !== 1 ? "s" : ""} · {records.length} check-in{records.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  {/* Records */}
                  {records
                    .sort((a, b) => (b.time?.seconds ?? 0) - (a.time?.seconds ?? 0))
                    .map((r, i) => (
                      <div key={i} style={{
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        padding: "7px 10px",
                        fontSize: "0.82rem",
                        color: "var(--text-primary)",
                        borderBottom: "1px solid var(--border)",
                      }}>
                        <span style={{ fontWeight: 500 }}>{r.name}</span>
                        <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontVariantNumeric: "tabular-nums" }}>
                          {r.time?.seconds
                            ? new Date(r.time.seconds * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                            : "—"}
                        </span>
                      </div>
                    ))}
                </div>
              );
            })
          )}
        </div>
      )}
    </>
  );
}

export default Dashboard;
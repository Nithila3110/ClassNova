import React, { useEffect, useState } from "react";
import {
  collection, onSnapshot, doc, deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase";


function isExpired(poll) {
  if (!poll.expiresAt) return false;
  const ms = poll.expiresAt?.seconds
    ? poll.expiresAt.seconds * 1000
    : new Date(poll.expiresAt).getTime();
  return ms < Date.now();
}

function timeLeft(poll) {
  if (!poll.expiresAt) return null;
  const ms = poll.expiresAt?.seconds
    ? poll.expiresAt.seconds * 1000
    : new Date(poll.expiresAt).getTime();
  const diff = ms - Date.now();
  if (diff <= 0) return "Expired";
  const mins = Math.floor(diff / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  if (mins >= 60) return `${Math.floor(mins / 60)}h ${mins % 60}m left`;
  if (mins > 0) return `${mins}m ${secs}s left`;
  return `${secs}s left`;
}

function PollCard({ poll, onDelete }) {
  const [, forceUpdate] = useState(0);
  // Refresh countdown every second
  useEffect(() => {
    if (!poll.expiresAt) return;
    const id = setInterval(() => forceUpdate((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [poll.expiresAt]);

  const total = poll.options.reduce((s, o) => s + o.votes, 0);
  const expired = isExpired(poll);
  const remaining = timeLeft(poll);

  return (
    <div className="poll-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
        <div className="poll-question" style={{ marginBottom: 0, flex: 1 }}>{poll.question}</div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0, marginLeft: "8px" }}>
          {remaining && (
            <span style={{
              fontSize: "0.68rem", fontWeight: 700,
              color: expired ? "var(--text-muted)" : "var(--amber)",
              background: expired ? "var(--bg-subtle)" : "var(--amber-soft)",
              border: `1px solid ${expired ? "var(--border)" : "rgba(180,83,9,0.2)"}`,
              padding: "2px 7px", borderRadius: "100px",
            }}>
              {remaining}
            </span>
          )}
          {!poll.expiresAt && (
            <span style={{
              fontSize: "0.68rem", fontWeight: 700,
              color: "var(--green)", background: "var(--green-soft)",
              border: "1px solid rgba(22,163,74,0.2)",
              padding: "2px 7px", borderRadius: "100px",
            }}>
              Open
            </span>
          )}
          <button
            onClick={() => onDelete(poll.id)}
            style={{
              background: "none", border: "none", cursor: "pointer",
              fontSize: "0.8rem", color: "var(--text-muted)",
              padding: "2px 6px", borderRadius: "6px", transition: "background 0.15s",
            }}
            onMouseOver={(e) => e.currentTarget.style.background = "#fee2e2"}
            onMouseOut={(e) => e.currentTarget.style.background = "none"}
            title="Delete poll"
          >✕</button>
        </div>
      </div>

      {poll.options.map((opt, i) => {
        const pct = total ? ((opt.votes / total) * 100).toFixed(1) : 0;
        return (
          <div className="poll-option" key={i}>
            <div style={{
              display: "flex", justifyContent: "space-between",
              fontSize: "0.84rem", marginBottom: "5px",
              fontWeight: 500, color: "var(--text-primary)",
            }}>
              <span>{opt.text}</span>
              <span style={{ color: "var(--text-secondary)", fontWeight: 600 }}>
                {opt.votes} vote{opt.votes !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="poll-bar-track">
              <div className="poll-bar-fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="poll-percentage">{pct}%</div>
          </div>
        );
      })}

      <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "8px", textAlign: "right" }}>
        {total} response{total !== 1 ? "s" : ""} total
      </div>
    </div>
  );
}

function PollResults() {
  const [polls, setPolls] = useState([]);
  const [tab, setTab] = useState("active"); // "active" | "archived"

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "polls"), (snap) => {
      setPolls(snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse());
    });
    return () => unsub();
  }, []);

  const deletePoll = async (pollId) => {
    await deleteDoc(doc(db, "polls", pollId));
  };

  const activePolls = polls.filter((p) => !isExpired(p));
  const archivedPolls = polls.filter((p) => isExpired(p));

  return (
    <>
      <div className="card-header" style={{ marginBottom: "14px" }}>
        <div className="card-icon-wrap" style={{ background: "#f0fdf4" }}>📈</div>
        <div>
          <div className="card-title">Poll Results</div>
          <div className="card-meta">Live — read only</div>
        </div>
        <div className="card-tabs" style={{ marginLeft: "auto" }}>
          <button
            className={`card-tab ${tab === "active" ? "active" : ""}`}
            onClick={() => setTab("active")}
          >
            Active {activePolls.length > 0 && `(${activePolls.length})`}
          </button>
          <button
            className={`card-tab ${tab === "archived" ? "active" : ""}`}
            onClick={() => setTab("archived")}
          >
            Archive {archivedPolls.length > 0 && `(${archivedPolls.length})`}
          </button>
        </div>
      </div>

      {/* Active tab */}
      {tab === "active" && (
        activePolls.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📋</span>
            <p>No active polls. Create one to get started.</p>
          </div>
        ) : (
          <div className="polls-list">
            {activePolls.map((poll) => (
              <PollCard key={poll.id} poll={poll} onDelete={deletePoll} />
            ))}
          </div>
        )
      )}

      {/* Archive tab */}
      {tab === "archived" && (
        archivedPolls.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📦</span>
            <p>No archived polls yet.</p>
          </div>
        ) : (
          <div className="polls-list">
            {archivedPolls.map((poll) => (
              <PollCard key={poll.id} poll={poll} onDelete={deletePoll} />
            ))}
          </div>
        )
      )}
    </>
  );
}

export default PollResults;

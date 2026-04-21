import React, { useEffect, useState } from "react";
import {
  collection, onSnapshot, doc, updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";


const VOTED_KEY = "classnova_voted_polls";

function getVoted() {
  try { return JSON.parse(localStorage.getItem(VOTED_KEY) || "{}"); }
  catch { return {}; }
}

function saveVote(pollId, optionIndex) {
  const v = getVoted();
  v[pollId] = optionIndex;
  localStorage.setItem(VOTED_KEY, JSON.stringify(v));
}

function isExpired(poll) {
  if (!poll.expiresAt) return false;
  const ms = poll.expiresAt?.seconds
    ? poll.expiresAt.seconds * 1000
    : new Date(poll.expiresAt).getTime();
  return ms < Date.now();
}

function StudentPoll({ studentName }) {
  const [polls, setPolls] = useState([]);
  const [voted, setVoted] = useState(getVoted);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "polls"), (snap) => {
      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse();
      // Students only see active (non-expired) polls
      setPolls(all.filter((p) => !isExpired(p)));
    });
    return () => unsub();
  }, []);

  const vote = async (pollId, index) => {
    if (voted[pollId] !== undefined) return; // silently ignore, UI already shows result

    const poll = polls.find((p) => p.id === pollId);
    if (!poll) return;

    const updated = poll.options.map((o, i) =>
      i === index ? { ...o, votes: o.votes + 1 } : { ...o }
    );
    await updateDoc(doc(db, "polls", pollId), { options: updated });
    saveVote(pollId, index);
    setVoted((prev) => ({ ...prev, [pollId]: index }));
    showToast(`Voted for "${poll.options[index].text}" ✓`);
  };

  return (
    <>
      <div className="card-header">
        <div className="card-icon-wrap polls">🗳️</div>
        <div>
          <div className="card-title">Class Polls</div>
          <div className="card-meta">Cast your vote — one per poll</div>
        </div>
        {polls.length > 0 && (
          <div
            className="card-badge"
            style={{
              marginLeft: "auto",
              background: "var(--bg-subtle)",
              color: "var(--text-secondary)",
              border: "1px solid var(--border)",
              fontSize: "0.7rem",
              fontWeight: 600,
              padding: "3px 9px",
              borderRadius: "100px",
            }}
          >
            {polls.filter((p) => voted[p.id] === undefined).length} to vote
          </div>
        )}
      </div>

      {polls.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">📋</span>
          <p>No polls yet — your teacher hasn't launched one.</p>
        </div>
      ) : (
        <div className="polls-list">
          {polls.map((poll) => {
            const total = poll.options.reduce((s, o) => s + o.votes, 0);
            const hasVoted = voted[poll.id] !== undefined;
            const myChoice = voted[poll.id];

            return (
              <div className="poll-card" key={poll.id}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                  <div className="poll-question" style={{ marginBottom: 0, flex: 1 }}>{poll.question}</div>
                  {hasVoted && (
                    <span style={{
                      fontSize: "0.7rem", fontWeight: 600,
                      color: "var(--green)",
                      background: "var(--green-soft)",
                      border: "1px solid rgba(22,163,74,0.2)",
                      padding: "2px 8px",
                      borderRadius: "100px",
                    }}>
                      Voted ✓
                    </span>
                  )}
                </div>

                {/* Before voting: show clickable buttons */}
                {!hasVoted && (
                  <>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "8px" }}>
                      {poll.options.map((opt, i) => (
                        <button
                          key={i}
                          className="student-vote-btn"
                          onClick={() => vote(poll.id, i)}
                        >
                          <span className="vote-option-letter">
                            {i === 0 ? "A" : "B"}
                          </span>
                          {opt.text}
                        </button>
                      ))}
                    </div>
                    <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", textAlign: "center", marginTop: "4px" }}>
                      Tap an option to cast your vote
                    </p>
                  </>
                )}

                {/* After voting: show results with their choice */}
                {hasVoted && (
                  <>
                    {poll.options.map((opt, i) => {
                      const pct = total ? ((opt.votes / total) * 100).toFixed(1) : 0;
                      const isChosen = i === myChoice;
                      return (
                        <div className="poll-option" key={i}>
                          <div style={{
                            display: "flex", justifyContent: "space-between",
                            alignItems: "center", marginBottom: "5px",
                            padding: "7px 11px",
                            background: isChosen ? "rgba(22,163,74,0.06)" : "var(--bg-subtle)",
                            border: `1px solid ${isChosen ? "rgba(22,163,74,0.3)" : "var(--border)"}`,
                            borderRadius: "9px",
                            fontSize: "0.84rem",
                            fontWeight: isChosen ? 600 : 400,
                          }}>
                            <span style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                              {isChosen && (
                                <span style={{ color: "var(--green)", fontSize: "0.75rem" }}>✓</span>
                              )}
                              {opt.text}
                            </span>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: 600 }}>
                              {opt.votes}
                            </span>
                          </div>
                          <div className="poll-bar-track">
                            <div
                              className="poll-bar-fill"
                              style={{
                                width: `${pct}%`,
                                background: isChosen ? "var(--green)" : "var(--text-primary)",
                                opacity: isChosen ? 1 : 0.4,
                              }}
                            />
                          </div>
                          <div className="poll-percentage">{pct}%</div>
                        </div>
                      );
                    })}
                    <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", textAlign: "center", marginTop: "8px" }}>
                      {total} response{total !== 1 ? "s" : ""} · Results update live
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

export default StudentPoll;

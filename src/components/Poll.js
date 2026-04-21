import React, { useEffect, useState } from "react";
import {
  getFirestore,
  collection, addDoc, onSnapshot, doc, updateDoc,
} from "firebase/firestore";
import app from "../firebase";

const db = getFirestore(app);

// LocalStorage key for tracking which polls this device has voted on
const VOTED_KEY = "classnova_voted_polls";

function getVoted() {
  try { return JSON.parse(localStorage.getItem(VOTED_KEY) || "{}"); }
  catch { return {}; }
}

function saveVote(pollId, optionIndex) {
  const voted = getVoted();
  voted[pollId] = optionIndex;
  localStorage.setItem(VOTED_KEY, JSON.stringify(voted));
}

function Poll() {
  const [question, setQuestion] = useState("");
  const [option1,  setOption1]  = useState("");
  const [option2,  setOption2]  = useState("");
  const [polls,    setPolls]    = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [toast,    setToast]    = useState(null);
  const [voted,    setVoted]    = useState(getVoted);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "polls"), (snap) => {
      setPolls(snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse());
    });
    return () => unsub();
  }, []);

  const createPoll = async () => {
    if (!question.trim() || !option1.trim() || !option2.trim()) {
      showToast("Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      await addDoc(collection(db, "polls"), {
        question: question.trim(),
        options: [
          { text: option1.trim(), votes: 0 },
          { text: option2.trim(), votes: 0 },
        ],
        createdAt: new Date(),
      });
      setQuestion(""); setOption1(""); setOption2("");
      showToast("Poll created ✓");
    } catch {
      showToast("Failed to create poll.");
    } finally {
      setLoading(false);
    }
  };

  const vote = async (pollId, index) => {
    // Already voted on this poll?
    if (voted[pollId] !== undefined) {
      showToast("You've already voted on this poll");
      return;
    }

    const poll = polls.find((p) => p.id === pollId);
    if (!poll) return;

    const updated = poll.options.map((o, i) =>
      i === index ? { ...o, votes: o.votes + 1 } : { ...o }
    );

    await updateDoc(doc(db, "polls", pollId), { options: updated });

    // Persist vote to localStorage
    saveVote(pollId, index);
    setVoted((prev) => ({ ...prev, [pollId]: index }));
  };

  return (
    <>
      <div className="card-header">
        <div className="card-icon-wrap polls">📊</div>
        <div>
          <div className="card-title">Classroom Polls</div>
          <div className="card-meta">Teacher creates · Students vote once</div>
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
            {polls.length} polls
          </div>
        )}
      </div>

      {/* ── Teacher: Create Poll ── */}
      <div style={{
        padding: "14px",
        background: "var(--bg-subtle)",
        border: "1px solid var(--border)",
        borderRadius: "12px",
        marginBottom: "18px",
      }}>
        <div style={{
          fontSize: "0.72rem",
          fontWeight: 700,
          color: "var(--text-muted)",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          marginBottom: "12px",
        }}>
          Teacher — Create Poll
        </div>
        <div className="input-group">
          <input id="poll-question-input" placeholder="Ask a question…"
            value={question} onChange={(e) => setQuestion(e.target.value)} />
        </div>
        <div className="input-group">
          <input id="poll-option1-input" placeholder="Option A"
            value={option1} onChange={(e) => setOption1(e.target.value)} />
        </div>
        <div className="input-group" style={{ marginBottom: "12px" }}>
          <input id="poll-option2-input" placeholder="Option B"
            value={option2} onChange={(e) => setOption2(e.target.value)} />
        </div>
        <button id="poll-create-btn" className="btn-primary"
          onClick={createPoll} disabled={loading}>
          {loading ? "Creating…" : "Create Poll"}
        </button>
      </div>

      {/* ── Student: Active polls ── */}
      {polls.length > 0 && (
        <>
          <div style={{
            fontSize: "0.72rem",
            fontWeight: 700,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            marginBottom: "12px",
          }}>
            Student — Vote
          </div>
          <div className="polls-list">
            {polls.map((poll) => {
              const total = poll.options.reduce((s, o) => s + o.votes, 0);
              const userVoted = voted[poll.id] !== undefined;
              const userChoice = voted[poll.id];

              return (
                <div className="poll-card" key={poll.id}>
                  <div className="poll-question">{poll.question}</div>

                  {/* Voted state — show results only */}
                  {userVoted ? (
                    <div>
                      {poll.options.map((opt, i) => {
                        const pct = total ? ((opt.votes / total) * 100).toFixed(1) : 0;
                        const isChosen = i === userChoice;
                        return (
                          <div className="poll-option" key={i}>
                            <div style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              marginBottom: "5px",
                              padding: "7px 11px",
                              background: isChosen ? "rgba(0,0,0,0.04)" : "transparent",
                              border: `1px solid ${isChosen ? "var(--border-focus)" : "var(--border)"}`,
                              borderRadius: "9px",
                              fontSize: "0.83rem",
                              fontWeight: isChosen ? 600 : 400,
                              color: "var(--text-primary)",
                            }}>
                              <span>
                                {isChosen && <span style={{ marginRight: "6px", fontSize: "0.7rem" }}>✓</span>}
                                {opt.text}
                              </span>
                              <span style={{ color: "var(--text-secondary)", fontSize: "0.75rem", fontWeight: 600 }}>
                                {opt.votes}
                              </span>
                            </div>
                            <div className="poll-bar-track">
                              <div className="poll-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                            <div className="poll-percentage">{pct}%</div>
                          </div>
                        );
                      })}
                      <div style={{
                        fontSize: "0.73rem",
                        color: "var(--text-muted)",
                        marginTop: "8px",
                        textAlign: "center",
                      }}>
                        {total} vote{total !== 1 ? "s" : ""} total · You've voted
                      </div>
                    </div>
                  ) : (
                    /* Not voted — show vote buttons */
                    <div>
                      {poll.options.map((opt, i) => (
                        <div className="poll-option" key={i}>
                          <button
                            className="poll-option-btn"
                            onClick={() => vote(poll.id, i)}
                          >
                            <span>{opt.text}</span>
                            <span className="poll-vote-count">
                              {poll.options.reduce((s, o) => s + o.votes, 0)} voted
                            </span>
                          </button>
                        </div>
                      ))}
                      <div style={{
                        fontSize: "0.73rem",
                        color: "var(--text-muted)",
                        marginTop: "4px",
                        textAlign: "center",
                      }}>
                        Choose an option to vote · one vote per poll
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {polls.length === 0 && (
        <div className="empty-state">
          <span className="empty-state-icon">📋</span>
          <p>No polls yet. Create one above.</p>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

export default Poll;
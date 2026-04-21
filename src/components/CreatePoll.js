import React, { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../firebase";


const DURATIONS = [
  { label: "5 min", value: 5 },
  { label: "15 min", value: 15 },
  { label: "30 min", value: 30 },
  { label: "1 hr", value: 60 },
  { label: "Open", value: 0 },
];

function CreatePoll() {
  const [question, setQuestion] = useState("");
  const [option1, setOption1] = useState("");
  const [option2, setOption2] = useState("");
  const [duration, setDuration] = useState(15); // minutes; 0 = no expiry
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const createPoll = async () => {
    if (!question.trim() || !option1.trim() || !option2.trim()) {
      showToast("Please fill in the question and both options.");
      return;
    }
    setLoading(true);
    try {
      const expiresAt = duration > 0
        ? new Date(Date.now() + duration * 60 * 1000)
        : null;

      await addDoc(collection(db, "polls"), {
        question: question.trim(),
        options: [
          { text: option1.trim(), votes: 0 },
          { text: option2.trim(), votes: 0 },
        ],
        duration,          // minutes (0 = open)
        expiresAt,         // Date object or null
        createdAt: new Date(),
      });
      setQuestion(""); setOption1(""); setOption2("");
      const label = duration > 0 ? `Closes in ${duration < 60 ? duration + " min" : "1 hr"}` : "Open poll";
      showToast(`Poll created — ${label} ✓`);
    } catch {
      showToast("Failed to create poll.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="card-header">
        <div className="card-icon-wrap polls">📊</div>
        <div>
          <div className="card-title">Create a Poll</div>
          <div className="card-meta">Students see this instantly</div>
        </div>
      </div>

      <div className="input-group">
        <label className="field-label">Question</label>
        <input
          id="poll-question-input"
          placeholder="e.g. Do you understand this topic?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "14px" }}>
        <div className="input-group" style={{ marginBottom: 0 }}>
          <label className="field-label">Option A</label>
          <input id="poll-option1-input" placeholder="Yes" value={option1} onChange={(e) => setOption1(e.target.value)} />
        </div>
        <div className="input-group" style={{ marginBottom: 0 }}>
          <label className="field-label">Option B</label>
          <input id="poll-option2-input" placeholder="No" value={option2} onChange={(e) => setOption2(e.target.value)} />
        </div>
      </div>

      {/* Duration picker */}
      <div style={{ marginBottom: "16px" }}>
        <label className="field-label">Poll Duration</label>
        <div className="duration-picker">
          {DURATIONS.map((d) => (
            <button
              key={d.value}
              className={`duration-btn ${duration === d.value ? "active" : ""}`}
              onClick={() => setDuration(d.value)}
              type="button"
            >
              {d.label}
            </button>
          ))}
        </div>
        <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "6px" }}>
          {duration === 0
            ? "Poll stays open until you delete it."
            : `Poll automatically closes after ${duration < 60 ? duration + " minutes" : "1 hour"}.`}
        </p>
      </div>

      <button
        id="poll-create-btn"
        className="btn-primary"
        onClick={createPoll}
        disabled={loading}
      >
        {loading ? "Creating…" : "Launch Poll for Students"}
      </button>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

export default CreatePoll;

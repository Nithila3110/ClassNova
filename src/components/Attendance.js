import React, { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../firebase";
import { serverTimestamp } from "firebase/firestore";


function Attendance() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      showToast("Please enter your name first");
      return;
    }
    setLoading(true);
    try {
      await addDoc(collection(db, "attendance"), {
        name: trimmed,
        sessionId: "session1",
        time: serverTimestamp(),
      });
      setName("");
      showToast(`${trimmed} checked in ✓`);
    } catch {
      showToast("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="card-header">
        <div className="card-icon-wrap attendance">✅</div>
        <div>
          <div className="card-title">Mark Attendance</div>
          <div className="card-meta">Check in for today's class</div>
        </div>
      </div>

      <div className="input-group">
        <input
          id="attendance-name-input"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          autoComplete="off"
        />
      </div>

      <button
        id="attendance-submit-btn"
        className="btn-primary"
        onClick={submit}
        disabled={loading}
      >
        {loading ? "Marking…" : "Mark Present"}
      </button>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

export default Attendance;
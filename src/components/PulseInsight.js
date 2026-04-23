import React, { useEffect, useState, useRef } from "react";
import {
  collection, onSnapshot, addDoc,
} from "firebase/firestore";
import { db } from "../firebase";

/* ─── Rule-based insight engine ─────────────────────────────────────────── */
function generateInsight({ students, pollCount, engagement, recentVoters, totalResponses }) {
  const insights = [];

  if (students === 0) {
    insights.push("🎯 Session is live — waiting for students to join...");
  } else if (students < 5) {
    insights.push(`👋 ${students} student${students > 1 ? "s" : ""} joined — class is warming up!`);
  }

  if (pollCount === 0 && students > 0) {
    insights.push("💡 Students are present — launch a poll to kickstart engagement!");
  }

  if (engagement >= 90) {
    insights.push(`🔥 Exceptional engagement — ${engagement}% response rate. Class is fully locked in!`);
  } else if (engagement >= 70) {
    insights.push(`✅ Strong participation at ${engagement}% — great session energy!`);
  } else if (engagement > 0 && engagement < 50) {
    const dormant = students - Math.round((engagement / 100) * students);
    insights.push(`⚠️ ${dormant} student${dormant > 1 ? "s" : ""} haven't responded yet — consider a nudge!`);
  }

  if (recentVoters > 0 && pollCount > 0) {
    insights.push(`🚀 ${recentVoters} vote${recentVoters > 1 ? "s" : ""} in the last 2 minutes — momentum building!`);
  }

  if (totalResponses > 0 && pollCount > 1) {
    const avg = Math.round(totalResponses / pollCount);
    insights.push(`📊 Average of ${avg} response${avg !== 1 ? "s" : ""} per poll — great data density!`);
  }

  if (insights.length === 0) {
    insights.push("📡 ClassNova Pulse is monitoring your session in real-time...");
  }

  return insights[Math.floor(Math.random() * insights.length)];
}

/* ─── Typewriter hook ────────────────────────────────────────────────────── */
function useTypewriter(text, speed = 28) {
  const [displayed, setDisplayed] = useState("");
  const prevTextRef = useRef("");

  useEffect(() => {
    if (text === prevTextRef.current) return;
    prevTextRef.current = text;
    setDisplayed("");
    let i = 0;
    const id = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);

  return displayed;
}

/* ─── Main Component ─────────────────────────────────────────────────────── */
function PulseInsight() {
  const [students, setStudents] = useState([]);
  const [polls, setPolls] = useState([]);
  const [responses, setResponses] = useState([]);
  const [insight, setInsight] = useState("📡 ClassNova Pulse is starting up...");
  const [nudgeSent, setNudgeSent] = useState(false);
  const [nudgeCooldown, setNudgeCooldown] = useState(false);

  const displayedInsight = useTypewriter(insight);

  // Live data listeners
  useEffect(() => {
    const u1 = onSnapshot(collection(db, "attendance"), (s) =>
      setStudents(s.docs.map((d) => d.data()))
    );
    const u2 = onSnapshot(collection(db, "polls"), (s) =>
      setPolls(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const u3 = onSnapshot(collection(db, "responses"), (s) =>
      setResponses(s.docs.map((d) => d.data()))
    );
    return () => { u1(); u2(); u3(); };
  }, []);

  // Compute derived metrics
  const pollCount = polls.length;
  const totalResponses = responses.length;
  const engagement =
    students.length === 0
      ? 0
      : Math.round((totalResponses / students.length) * 100);

  const twoMinsAgo = Date.now() - 2 * 60 * 1000;
  const recentVoters = responses.filter((r) => {
    const ts = r.createdAt?.seconds ? r.createdAt.seconds * 1000
      : r.createdAt ? new Date(r.createdAt).getTime() : 0;
    return ts > twoMinsAgo;
  }).length;

  // Refresh insight every 30 seconds
  useEffect(() => {
    const refresh = () => {
      setInsight(generateInsight({
        students: students.length,
        pollCount,
        engagement,
        recentVoters,
        totalResponses,
      }));
    };
    refresh();
    const id = setInterval(refresh, 30000);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [students.length, pollCount, engagement, recentVoters, totalResponses]);

  const handleNudge = async () => {
    if (nudgeCooldown) return;
    setNudgeCooldown(true);
    setNudgeSent(true);
    try {
      await addDoc(collection(db, "pulses"), {
        message: "Your teacher wants you to respond to the current poll! 📢",
        createdAt: new Date(),
      });
    } catch (e) {
      console.error("Nudge failed:", e);
    }
    setTimeout(() => {
      setNudgeSent(false);
      setNudgeCooldown(false);
    }, 8000);
  };

  return (
    <div className="pulse-card">
      <div className="pulse-header">
        <div className="pulse-icon-wrap">
          <span className="pulse-icon-dot" />
          <span className="pulse-icon-dot pulse-dot-2" />
          <span className="pulse-icon-dot pulse-dot-3" />
        </div>
        <div>
          <div className="pulse-title">ClassNova Pulse</div>
          <div className="pulse-subtitle">AI Engagement Engine · Live</div>
        </div>
        <div className="pulse-live-badge">
          <span className="pulse-live-dot" />
          LIVE
        </div>
      </div>

      <div className="pulse-insight-box">
        <span className="pulse-insight-text">{displayedInsight}</span>
        <span className="pulse-cursor">|</span>
      </div>

      <div className="pulse-stats-row">
        <div className="pulse-stat">
          <span className="pulse-stat-num">{students.length}</span>
          <span className="pulse-stat-lbl">Students</span>
        </div>
        <div className="pulse-stat">
          <span className="pulse-stat-num">{pollCount}</span>
          <span className="pulse-stat-lbl">Polls</span>
        </div>
        <div className="pulse-stat">
          <span
            className="pulse-stat-num"
            style={{
              color: engagement >= 70
                ? "var(--green)"
                : engagement >= 40
                ? "var(--amber)"
                : engagement > 0
                ? "var(--rose)"
                : undefined,
            }}
          >
            {engagement}%
          </span>
          <span className="pulse-stat-lbl">Engagement</span>
        </div>
        <div className="pulse-stat">
          <span className="pulse-stat-num">{totalResponses}</span>
          <span className="pulse-stat-lbl">Responses</span>
        </div>
      </div>

      <button
        className={`pulse-nudge-btn ${nudgeSent ? "nudge-sent" : ""}`}
        onClick={handleNudge}
        disabled={nudgeCooldown}
      >
        {nudgeSent
          ? "✓ Nudge sent to all students!"
          : "📢 Nudge Students to Respond"}
      </button>
    </div>
  );
}

export default PulseInsight;

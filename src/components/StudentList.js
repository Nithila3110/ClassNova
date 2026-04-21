import React, { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";



// Muted, warm avatar palette — no neon
const AVATAR_BG = [
  "#7c6d64", "#5a7a6e", "#6d6a8a", "#8a6d5a", "#6a7a5a",
];

function StudentList() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "attendance"), (snapshot) => {
      const list = snapshot.docs
        .map((doc) => doc.data())
        .sort((a, b) => (b.time?.seconds ?? 0) - (a.time?.seconds ?? 0));
      setStudents(list);
    });
    return () => unsubscribe();
  }, []);

  const formatTime = (sec) => {
    if (!sec) return "—";
    return new Date(sec * 1000).toLocaleTimeString([], {
      hour: "2-digit", minute: "2-digit",
    });
  };

  const getInitials = (name = "") =>
    name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <>
      <div className="card-header">
        <div className="card-icon-wrap students">👥</div>
        <div>
          <div className="card-title">Student List</div>
          <div className="card-meta">Sorted by check-in time</div>
        </div>
        {students.length > 0 && (
          <div className="card-badge live" style={{ marginLeft: "auto" }}>
            {students.length} present
          </div>
        )}
      </div>

      {students.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">🎓</span>
          <p>No students checked in yet</p>
        </div>
      ) : (
        <div className="student-list">
          {students.map((s, i) => (
            <div className="student-item" key={i}>
              <div
                className="student-avatar"
                style={{ background: AVATAR_BG[i % AVATAR_BG.length] }}
              >
                {getInitials(s.name)}
              </div>
              <span className="student-name">{s.name}</span>
              <span className="student-time">{formatTime(s.time?.seconds)}</span>
              <span className="student-dot" />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default StudentList;
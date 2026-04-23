import React, { useEffect, useState, useCallback } from "react";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

const SESSION_DOC = "sessions/active";

/** Generate a random 6-char alphanumeric code */
function makeCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

/**
 * Teacher-side: displays current session code and allows regeneration.
 * Writes code to Firestore so students can validate.
 */
export function TeacherSessionCode() {
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);

  const publishCode = useCallback(async (newCode) => {
    await setDoc(doc(db, "sessions", "active"), {
      code: newCode,
      createdAt: new Date(),
    });
    setCode(newCode);
  }, []);

  // Generate code on mount if none exists
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "sessions", "active"), (snap) => {
      if (snap.exists()) {
        setCode(snap.data().code);
      } else {
        publishCode(makeCode());
      }
    });
    return () => unsub();
  }, [publishCode]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegen = () => {
    publishCode(makeCode());
  };

  if (!code) return null;

  return (
    <div className="session-code-block">
      <div className="session-code-label">Class Session Code</div>
      <div className="session-code-row">
        <div className="session-code-value">{code}</div>
        <button
          className="session-code-btn copy-btn"
          onClick={handleCopy}
          title="Copy code"
        >
          {copied ? "✓ Copied" : "Copy"}
        </button>
        <button
          className="session-code-btn regen-btn"
          onClick={handleRegen}
          title="Generate new code"
        >
          ↺ New
        </button>
      </div>
      <div className="session-code-hint">Share this with your students</div>
    </div>
  );
}

/**
 * Student-side: validates a code against Firestore.
 * Returns { valid: bool } after check.
 */
export async function validateSessionCode(inputCode) {
  const { getDoc } = await import("firebase/firestore");
  const snap = await getDoc(doc(db, "sessions", "active"));
  if (!snap.exists()) return false;
  return snap.data().code?.toUpperCase() === inputCode.trim().toUpperCase();
}

export { SESSION_DOC };

import React, { useState } from "react";
import { ClassNovaLogo, TeacherIcon, StudentIcon } from "../components/Icons";
import { validateSessionCode } from "../components/SessionCode";

const TEACHER_PASSWORD = "pass1234";

function LoginPage({ onLogin, theme, toggleTheme }) {
  const [step,         setStep]         = useState("role");
  const [password,     setPassword]     = useState("");
  const [studentName,  setStudentName]  = useState("");
  const [sessionCode,  setSessionCode]  = useState("");
  const [error,        setError]        = useState("");
  const [pwVisible,    setPwVisible]    = useState(false);
  const [validating,   setValidating]   = useState(false);

  const reset = (nextStep) => {
    setError(""); setPassword(""); setStudentName(""); setSessionCode(""); setStep(nextStep);
  };

  const handleTeacherLogin = () => {
    if (password === TEACHER_PASSWORD) {
      onLogin({ role: "teacher" });
    } else {
      setError("Incorrect password. Please try again.");
    }
  };

  const handleStudentLogin = async () => {
    const name = studentName.trim();
    const code = sessionCode.trim();
    if (!name) { setError("Please enter your full name."); return; }
    if (!code) { setError("Please enter the session code from your teacher."); return; }

    setValidating(true);
    setError("");
    try {
      const valid = await validateSessionCode(code);
      if (valid) {
        onLogin({ role: "student", name, sessionCode: code.toUpperCase() });
      } else {
        setError("Invalid session code. Ask your teacher for the current code.");
      }
    } catch {
      setError("Could not verify session code. Check your connection.");
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="login-page">
      {/* Theme toggle top-right */}
      <button
        className="theme-toggle"
        onClick={toggleTheme}
        style={{ position: "fixed", top: 18, right: 18, zIndex: 10 }}
        title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        {theme === "dark" ? "☀️" : "🌙"}
      </button>

      <div className="login-card">

        {/* Brand */}
        <div className="login-brand">
          <div className="login-logo-wrap">
            <ClassNovaLogo size={30} />
          </div>
          <h1 className="login-title">ClassNova</h1>
          <p className="login-sub">Smart Classroom Dashboard</p>
        </div>

        {/* ── Step 1: Role Selection ── */}
        {step === "role" && (
          <div className="login-step">
            <p className="login-choose-label">Select your role to continue</p>
            <div className="role-grid">
              <button className="role-card" onClick={() => reset("teacher")}>
                <span className="role-emoji"><TeacherIcon size={40} /></span>
                <span className="role-name">Teacher</span>
                <span className="role-desc">Create polls &amp; manage your class</span>
              </button>
              <button className="role-card" onClick={() => reset("student")}>
                <span className="role-emoji"><StudentIcon size={40} /></span>
                <span className="role-name">Student</span>
                <span className="role-desc">Check in &amp; respond to polls</span>
              </button>
            </div>
          </div>
        )}

        {/* ── Step 2a: Teacher Login ── */}
        {step === "teacher" && (
          <div className="login-step">
            <div className="login-step-header">
              <button className="login-back-btn" onClick={() => reset("role")}>← Back</button>
              <span className="login-step-title" style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                <TeacherIcon size={18} /> Teacher Login
              </span>
            </div>
            <p className="login-field-label">Password</p>
            <div className="login-input-wrap">
              <input
                className="login-input"
                type={pwVisible ? "text" : "password"}
                placeholder="Enter teacher password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleTeacherLogin()}
                autoFocus
              />
              <button className="pw-toggle" onClick={() => setPwVisible((v) => !v)} tabIndex={-1}>
                {pwVisible ? "🙈" : "👁"}
              </button>
            </div>
            {error && <p className="login-error">{error}</p>}
            <button className="login-submit-btn" onClick={handleTeacherLogin}>
              Enter Teacher Dashboard →
            </button>
          </div>
        )}

        {/* ── Step 2b: Student Login ── */}
        {step === "student" && (
          <div className="login-step">
            <div className="login-step-header">
              <button className="login-back-btn" onClick={() => reset("role")}>← Back</button>
              <span className="login-step-title" style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                <StudentIcon size={18} /> Student Login
              </span>
            </div>
            <p className="login-field-label">Your Name</p>
            <input
              className="login-input"
              type="text"
              placeholder="Enter your full name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !sessionCode && document.getElementById("sc-input")?.focus()}
              autoFocus
              autoComplete="off"
            />
            <p className="login-field-label" style={{ marginTop: "10px" }}>Session Code</p>
            <input
              id="sc-input"
              className="session-code-input"
              type="text"
              placeholder="E.g. AB3X9Z"
              value={sessionCode}
              onChange={(e) => setSessionCode(e.target.value.toUpperCase().slice(0, 6))}
              onKeyDown={(e) => e.key === "Enter" && handleStudentLogin()}
              autoComplete="off"
              maxLength={6}
            />
            <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: "10px" }}>
              Ask your teacher for today's 6-character session code.
            </p>
            {error && <p className="login-error">{error}</p>}
            <button
              className="login-submit-btn student-btn"
              onClick={handleStudentLogin}
              disabled={validating}
            >
              {validating ? "Verifying…" : "Join Class →"}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default LoginPage;

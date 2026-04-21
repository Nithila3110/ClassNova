import React, { useState } from "react";
import { ClassNovaLogo, TeacherIcon, StudentIcon } from "../components/Icons";

const TEACHER_PASSWORD = "pass1234";

function LoginPage({ onLogin }) {
  const [step,        setStep]        = useState("role");
  const [password,    setPassword]    = useState("");
  const [studentName, setStudentName] = useState("");
  const [error,       setError]       = useState("");
  const [pwVisible,   setPwVisible]   = useState(false);

  const reset = (nextStep) => {
    setError(""); setPassword(""); setStudentName(""); setStep(nextStep);
  };

  const handleTeacherLogin = () => {
    if (password === TEACHER_PASSWORD) {
      onLogin({ role: "teacher" });
    } else {
      setError("Incorrect password. Please try again.");
    }
  };

  const handleStudentLogin = () => {
    const name = studentName.trim();
    if (!name) { setError("Please enter your full name."); return; }
    onLogin({ role: "student", name });
  };

  return (
    <div className="login-page">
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
                <span className="role-emoji">
                  <TeacherIcon size={40} />
                </span>
                <span className="role-name">Teacher</span>
                <span className="role-desc">Create polls &amp; manage your class</span>
              </button>
              <button className="role-card" onClick={() => reset("student")}>
                <span className="role-emoji">
                  <StudentIcon size={40} />
                </span>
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
              onKeyDown={(e) => e.key === "Enter" && handleStudentLogin()}
              autoFocus
              autoComplete="off"
            />
            {error && <p className="login-error">{error}</p>}
            <button className="login-submit-btn student-btn" onClick={handleStudentLogin}>
              Join Class →
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default LoginPage;

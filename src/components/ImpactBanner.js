import React, { useEffect, useState, useRef } from "react";

const STATS = [
  { end: 2.3, suffix: "B+", label: "Students Worldwide", prefix: "" },
  { end: 67, suffix: "%", label: "Less Attendance Fraud", prefix: "" },
  { end: 4, suffix: "×", label: "More Poll Engagement", prefix: "" },
];

function useCountUp(target, duration = 1800, suffix = "") {
  const [val, setVal] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = +(eased * target).toFixed(target < 10 ? 1 : 0);
      setVal(current);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);

  return val;
}

function StatCounter({ stat, delay }) {
  const [started, setStarted] = useState(false);
  const count = useCountUp(started ? stat.end : 0, 1800);

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  const display = stat.end < 10 ? count.toFixed(1) : Math.round(count);

  return (
    <div className="impact-stat">
      <div className="impact-stat-num">
        {stat.prefix}{display}{stat.suffix}
      </div>
      <div className="impact-stat-lbl">{stat.label}</div>
    </div>
  );
}

function ImpactBanner() {
  const [visible, setVisible] = useState(true);
  const [taglineIdx, setTaglineIdx] = useState(0);

  const taglines = [
    "Real-time classroom intelligence — built for the future of learning.",
    "Every student, every response, every insight. Instantly.",
    "Turn passive attendance into active, data-driven engagement.",
  ];

  useEffect(() => {
    const id = setInterval(() => {
      setTaglineIdx((i) => (i + 1) % taglines.length);
    }, 4000);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!visible) return null;

  return (
    <div className="impact-banner">
      <div className="impact-banner-inner">
        <div className="impact-left">
          <div className="impact-eyebrow">🎓 ClassNova for Education</div>
          <div className="impact-tagline">{taglines[taglineIdx]}</div>
        </div>

        <div className="impact-stats-row">
          {STATS.map((stat, i) => (
            <StatCounter key={stat.label} stat={stat} delay={300 + i * 200} />
          ))}
        </div>

        <button
          className="impact-dismiss"
          onClick={() => setVisible(false)}
          aria-label="Dismiss banner"
        >
          ×
        </button>
      </div>
    </div>
  );
}

export default ImpactBanner;

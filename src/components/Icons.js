import React from "react";

/**
 * ClassNova brand logo — open book with a small star/nova burst above.
 * Used in the header logo tile and login card.
 */
export function ClassNovaLogo({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Book left page */}
      <path
        d="M5 8C5 7.44772 5.44772 7 6 7H14C14.5523 7 15 7.44772 15 8V24C15 24.5523 14.5523 25 14 25H6C5.44772 25 5 24.5523 5 24V8Z"
        fill="#6366f1"
        opacity="0.15"
      />
      <path
        d="M6 8H14V24H6V8Z"
        fill="none"
        stroke="#6366f1"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Book right page */}
      <path
        d="M17 8C17 7.44772 17.4477 7 18 7H26C26.5523 7 27 7.44772 27 8V24C27 24.5523 26.5523 25 26 25H18C17.4477 25 17 24.5523 17 24V8Z"
        fill="#6366f1"
        opacity="0.08"
      />
      <path
        d="M18 8H26V24H18V8Z"
        fill="none"
        stroke="#6366f1"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Spine */}
      <line x1="16" y1="8" x2="16" y2="25" stroke="#6366f1" strokeWidth="1.6" strokeLinecap="round" />
      {/* Lines on left page */}
      <line x1="7.5" y1="11" x2="13" y2="11" stroke="#6366f1" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
      <line x1="7.5" y1="13.5" x2="13" y2="13.5" stroke="#6366f1" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
      <line x1="7.5" y1="16" x2="11" y2="16" stroke="#6366f1" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
      {/* Lines on right page */}
      <line x1="19" y1="11" x2="24.5" y2="11" stroke="#6366f1" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
      <line x1="19" y1="13.5" x2="24.5" y2="13.5" stroke="#6366f1" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
      <line x1="19" y1="16" x2="23" y2="16" stroke="#6366f1" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
      {/* Nova star burst */}
      <circle cx="24" cy="6" r="2.5" fill="#f59e0b" opacity="0.9" />
      <line x1="24" y1="2.5" x2="24" y2="3.5" stroke="#f59e0b" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      <line x1="24" y1="8.5" x2="24" y2="9.5" stroke="#f59e0b" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      <line x1="20.5" y1="6" x2="21.5" y2="6" stroke="#f59e0b" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      <line x1="26.5" y1="6" x2="27.5" y2="6" stroke="#f59e0b" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/**
 * Teacher icon — figure at a board with a checkmark.
 */
export function TeacherIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Whiteboard */}
      <rect x="3" y="4" width="20" height="14" rx="2" fill="#e0e7ff" stroke="#6366f1" strokeWidth="1.4" />
      {/* Board legs */}
      <line x1="13" y1="18" x2="11" y2="23" stroke="#6366f1" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="13" y1="18" x2="15" y2="23" stroke="#6366f1" strokeWidth="1.4" strokeLinecap="round" />
      {/* Checkmark on board */}
      <path d="M8 11L11 14L17 8" stroke="#6366f1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Teacher figure - head */}
      <circle cx="26" cy="9" r="3" fill="#6366f1" opacity="0.85" />
      {/* Teacher figure - body */}
      <path d="M23 14C23 12.3431 24.3431 11 26 11C27.6569 11 29 12.3431 29 14V20H23V14Z"
        fill="#6366f1" opacity="0.6" />
      {/* Pointer arm */}
      <line x1="23" y1="16" x2="19" y2="13" stroke="#6366f1" strokeWidth="1.4" strokeLinecap="round" />
      {/* Legs */}
      <line x1="24" y1="20" x2="24" y2="25" stroke="#6366f1" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="28" y1="20" x2="28" y2="25" stroke="#6366f1" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Student icon — figure at a desk with an open book/laptop.
 */
export function StudentIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Desk */}
      <rect x="3" y="20" width="26" height="2.5" rx="1.25" fill="#d1fae5" stroke="#10b981" strokeWidth="1.2" />
      {/* Desk legs */}
      <line x1="6" y1="22.5" x2="6" y2="27" stroke="#10b981" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="26" y1="22.5" x2="26" y2="27" stroke="#10b981" strokeWidth="1.3" strokeLinecap="round" />
      {/* Open book on desk */}
      <path d="M8 20C8 20 11 17 16 17C21 17 24 20 24 20" stroke="#10b981" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <line x1="16" y1="17" x2="16" y2="20" stroke="#10b981" strokeWidth="1.2" strokeLinecap="round" />
      {/* Student head */}
      <circle cx="16" cy="9" r="3.5" fill="#10b981" opacity="0.8" />
      {/* Graduation cap */}
      <rect x="12.5" y="6.5" width="7" height="1.2" rx="0.6" fill="#10b981" />
      <polygon points="16,4.5 20,6.5 16,7 12,6.5" fill="#10b981" opacity="0.9" />
      {/* Body */}
      <path d="M12 14C12 12.3431 13.7909 11 16 11C18.2091 11 20 12.3431 20 14V18H12V14Z"
        fill="#10b981" opacity="0.55" />
      {/* Arms on desk */}
      <line x1="12" y1="16" x2="9" y2="19" stroke="#10b981" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="20" y1="16" x2="23" y2="19" stroke="#10b981" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

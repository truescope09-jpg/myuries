import React from "react";

export function LogoMark({ className = "w-10 h-10" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="46" height="46" rx="12" fill="#0F1F3D" />
      <path d="M24 9L39 16.5V25C39 33.5 32.5 40 24 42C15.5 40 9 33.5 9 25V16.5L24 9Z" stroke="#F5A623" strokeWidth="2" />
      <text x="24" y="29" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fill="#F5A623" fontWeight="bold">
        E
      </text>
    </svg>
  );
}

export default function Logo({ markClassName = "w-10 h-10", showText = true, textClassName = "text-foreground" }) {
  return (
    <div className="flex items-center gap-2">
      <LogoMark className={markClassName} />
      {showText && <span className={`font-heading font-bold text-lg tracking-tight ${textClassName}`}>Mayur Interns</span>}
    </div>
  );
}
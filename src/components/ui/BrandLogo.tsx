import React from "react";

export function BrandLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="nexusWarmGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D95D39" />
          <stop offset="55%" stopColor="#D4A359" />
          <stop offset="100%" stopColor="#2F7D63" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="11"
        fill="url(#nexusWarmGrad)"
        fillOpacity="0.14"
        stroke="url(#nexusWarmGrad)"
        strokeWidth="1.5"
      />
      <circle cx="20" cy="20" r="9.5" stroke="url(#nexusWarmGrad)" strokeWidth="1.4" strokeDasharray="3 2.5" />
      <circle cx="20" cy="10.5" r="2.4" fill="#D95D39" />
      <circle cx="28.2" cy="24.8" r="2.4" fill="#2F7D63" />
      <circle cx="11.8" cy="24.8" r="2.4" fill="#B7791F" />
      <circle cx="20" cy="20" r="3" fill="#1C1917" />
    </svg>
  );
}

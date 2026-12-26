"use client";

import React from "react";

export function WelchiWordmark({
  tone = "blush",
  size = "md",
  className = "",
}: {
  tone?: "blush" | "dark" | "mocha" | "light";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const colorMap = {
    blush: "text-[#E7B6B3]",
    dark: "text-[#2C1F1A]",
    mocha: "text-[#8D7366]",
    light: "text-[#FAF7F5]",
  };
  const sizeMap = {
    sm: "text-xl tracking-[0.04em]",
    md: "text-2xl tracking-[0.04em]",
    lg: "text-4xl tracking-[0.05em]",
    xl: "text-5xl sm:text-6xl tracking-[0.06em]",
  };

  return (
    <span
      className={`font-display font-light lowercase select-none leading-none ${colorMap[tone]} ${sizeMap[size]} ${className}`}
    >
      welchi
    </span>
  );
}

export function WelchiMark({
  variant = "dark",
  size = 44,
  className = "",
}: {
  variant?: "dark" | "sand" | "bare";
  size?: number;
  className?: string;
}) {
  const bgStyle =
    variant === "dark"
      ? "bg-gradient-to-br from-[#352620] to-[#1D1411] shadow-[0_12px_28px_rgba(22,16,13,0.35)] border border-white/10"
      : variant === "sand"
        ? "bg-gradient-to-br from-[#E4D1C8] to-[#D1B5A9] shadow-[0_10px_24px_rgba(75,54,47,0.16)] border border-white/40"
        : "";

  const strokeStart = variant === "sand" ? "#F9EDE9" : "#F8E3E0";
  const strokeMid = variant === "sand" ? "#E2B5AE" : "#E7B6B3";
  const strokeEnd = variant === "sand" ? "#BD8A84" : "#C58F8A";

  const gradId = `welchi-w-${variant}-${size}`;

  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center rounded-[26%] shrink-0 ${bgStyle} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 128 128"
        width={Math.round(size * 0.72)}
        height={Math.round(size * 0.72)}
        fill="none"
      >
        <defs>
          <linearGradient id={gradId} x1="20" y1="20" x2="108" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={strokeStart} />
            <stop offset="52%" stopColor={strokeMid} />
            <stop offset="100%" stopColor={strokeEnd} />
          </linearGradient>
          <filter id={`${gradId}-glow`} x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#1A110E" floodOpacity="0.28" />
          </filter>
        </defs>
        <g filter={`url(#${gradId}-glow)`}>
          <path
            d="M24 40V69C24 83.5 35.8 95 50 95C57.8 95 64 89.6 64 82.8C64 89.6 70.2 95 78 95C92.2 95 104 83.5 104 69V40"
            stroke={`url(#${gradId})`}
            strokeWidth="18"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M64 52V81"
            stroke={`url(#${gradId})`}
            strokeWidth="18"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M28 42V67C28 77 35.5 85 45 87"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

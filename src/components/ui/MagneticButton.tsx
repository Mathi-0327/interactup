"use client";

import React, { useRef, useState } from "react";
import { useExperience } from "@/components/providers/ExperienceProvider";

export function MagneticButton({
  children,
  className = "",
  strength = 0.26,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const { motionMode } = useExperience();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (motionMode === "lite" || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-14, Math.min(14, (e.clientX - cx) * strength));
    const dy = Math.max(-10, Math.min(10, (e.clientY - cy) * strength));
    setOffset({ x: dx, y: dy });
  };

  const onLeave = () => setOffset({ x: 0, y: 0 });

  return (
    <div
      ref={wrapRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={
        motionMode === "3d"
          ? {
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
              transition:
                offset.x === 0 && offset.y === 0
                  ? "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)"
                  : "transform 80ms ease-out",
            }
          : undefined
      }
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
}

"use client";

import React, { useRef, useState } from "react";
import clsx from "clsx";
import { useExperience } from "@/components/providers/ExperienceProvider";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  strong?: boolean;
  children: React.ReactNode;
}

export function GlassCard({
  interactive = true,
  strong = false,
  className,
  children,
  ...props
}: GlassCardProps) {
  const { motionMode } = useExperience();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || motionMode === "lite" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 5,
      ry: (px - 0.5) * 6,
      gx: px * 100,
      gy: py * 100,
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        interactive && motionMode === "3d"
          ? {
              transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: tilt.hovered ? "transform 80ms ease-out" : "transform 350ms ease-out",
            }
          : undefined
      }
      className={clsx(
        "relative overflow-hidden rounded-2xl",
        strong ? "glass-panel-strong" : "glass-panel",
        className
      )}
      {...props}
    >
      {interactive && tilt.hovered && motionMode === "3d" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-200"
          style={{
            background: `radial-gradient(300px circle at ${tilt.gx}% ${tilt.gy}%, rgba(217, 93, 57, 0.13), transparent 65%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

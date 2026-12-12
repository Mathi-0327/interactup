"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";

export interface SurroundingCardItem {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
  cta: string;
}

export function SurroundingCarousel3D({ items }: { items: SurroundingCardItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const total = items.length;

  useEffect(() => {
    if (!autoRotate) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 3600);
    return () => clearInterval(id);
  }, [autoRotate, total]);

  const step = (dir: -1 | 1) => {
    setAutoRotate(false);
    setActiveIndex((prev) => (prev + dir + total) % total);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          aria-label={autoRotate ? "Pause carousel" : "Play carousel"}
          className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold hover:bg-[var(--accent-primary-soft)]"
        >
          {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{autoRotate ? "Playing" : "Paused"}</span>
        </button>
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous card"
          className="glass-pill h-9 w-9 rounded-full flex items-center justify-center hover:bg-[var(--accent-primary-soft)]"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next card"
          className="glass-pill h-9 w-9 rounded-full flex items-center justify-center hover:bg-[var(--accent-primary-soft)]"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Cylindrical Surrounding Card Ring */}
      <div
        className="relative h-[400px] sm:h-[430px] w-full overflow-hidden flex items-center justify-center select-none"
        style={{ perspective: "1300px" }}
        onMouseEnter={() => setAutoRotate(false)}
      >
        <div
          className="relative h-[340px] w-[280px] sm:w-[320px] transition-transform duration-700 ease-out"
          style={{
            transformStyle: "preserve-3d",
          }}
        >
          {items.map((item, idx) => {
            let offset = idx - activeIndex;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const angleDeg = offset * (360 / total);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const visible = absOffset <= 2.5;

            return (
              <div
                key={item.id}
                onClick={() => {
                  setAutoRotate(false);
                  setActiveIndex(idx);
                }}
                style={{
                  transform: `rotateY(${angleDeg}deg) translateZ(340px) scale(${
                    isCenter ? 1 : 0.86
                  })`,
                  opacity: visible ? (isCenter ? 1 : 0.72 - absOffset * 0.16) : 0,
                  zIndex: Math.round(50 - absOffset * 10),
                  pointerEvents: visible ? "auto" : "none",
                  transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 450ms ease",
                }}
                className={`absolute inset-0 cursor-pointer rounded-3xl overflow-hidden glass-panel-strong flex flex-col justify-between shadow-2xl ${
                  isCenter ? "border-[#D95D39]/55" : ""
                }`}
              >
                <div className="relative h-40 w-full overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-3 rounded-full bg-white/90 px-2.5 py-0.5 font-mono-data text-[10px] font-bold text-[#1C1917]">
                    {item.tag}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between bg-[var(--bg-surface)]/85">
                  <div>
                    <h3 className="font-display text-lg font-bold leading-snug">{item.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-1.5 line-clamp-2">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="pt-3 flex items-center justify-between">
                    <Link
                      href={item.href}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
                    >
                      {item.cta} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dot Indicator */}
      <div className="flex justify-center gap-2">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Focus ${item.title}`}
            onClick={() => {
              setAutoRotate(false);
              setActiveIndex(idx);
            }}
            className={`h-2 rounded-full transition-all ${
              idx === activeIndex ? "w-8 bg-[#D95D39]" : "w-2 bg-[var(--glass-border)]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

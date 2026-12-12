"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { VisitorPersona } from "@/lib/types";
import { playGlassClick } from "@/lib/sound";

interface ExperienceState {
  theme: "light" | "dark";
  motionMode: "3d" | "lite";
  textScale: "normal" | "large";
  highContrast: boolean;
  soundEnabled: boolean;
  persona: VisitorPersona;
  toggleTheme: () => void;
  toggleMotionMode: () => void;
  toggleTextScale: () => void;
  toggleHighContrast: () => void;
  toggleSound: () => void;
  setPersona: (persona: VisitorPersona) => void;
}

const ExperienceContext = createContext<ExperienceState | null>(null);

export function ExperienceProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [motionMode, setMotionMode] = useState<"3d" | "lite">("3d");
  const [textScale, setTextScale] = useState<"normal" | "large">("normal");
  const [highContrast, setHighContrast] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [persona, setPersonaState] = useState<VisitorPersona>("explorer");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("iu_theme_v2");
      if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);

      const savedMotion = localStorage.getItem("iu_motion");
      if (savedMotion === "3d" || savedMotion === "lite") {
        setMotionMode(savedMotion);
      } else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setMotionMode("lite");
      }

      const savedScale = localStorage.getItem("iu_scale");
      if (savedScale === "large" || savedScale === "normal") setTextScale(savedScale);

      const savedContrast = localStorage.getItem("iu_contrast");
      if (savedContrast === "true") setHighContrast(true);

      const savedSound = localStorage.getItem("iu_sound_v1");
      if (savedSound === "true") setSoundEnabled(true);

      const savedPersona = localStorage.getItem("iu_persona") as VisitorPersona | null;
      if (savedPersona && ["student", "college", "company", "explorer"].includes(savedPersona)) {
        setPersonaState(savedPersona);
      }
    } catch {}
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-motion", motionMode);
    root.setAttribute("data-scale", textScale);
    root.setAttribute("data-contrast", highContrast ? "high" : "normal");
  }, [theme, motionMode, textScale, highContrast]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      try {
        localStorage.setItem("iu_theme_v2", next);
      } catch {}
      return next;
    });
  };

  const toggleMotionMode = () => {
    setMotionMode((prev) => {
      const next = prev === "3d" ? "lite" : "3d";
      try {
        localStorage.setItem("iu_motion", next);
      } catch {}
      return next;
    });
  };

  const toggleTextScale = () => {
    setTextScale((prev) => {
      const next = prev === "normal" ? "large" : "normal";
      try {
        localStorage.setItem("iu_scale", next);
      } catch {}
      return next;
    });
  };

  const toggleHighContrast = () => {
    setHighContrast((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("iu_contrast", String(next));
      } catch {}
      return next;
    });
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("iu_sound_v1", String(next));
      } catch {}
      if (next) playGlassClick(true);
      return next;
    });
  };

  const setPersona = (next: VisitorPersona) => {
    setPersonaState(next);
    try {
      localStorage.setItem("iu_persona", next);
    } catch {}
  };

  return (
    <ExperienceContext.Provider
      value={{
        theme,
        motionMode,
        textScale,
        highContrast,
        soundEnabled,
        persona,
        toggleTheme,
        toggleMotionMode,
        toggleTextScale,
        toggleHighContrast,
        toggleSound,
        setPersona,
      }}
    >
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error("useExperience must be used inside ExperienceProvider");
  }
  return ctx;
}

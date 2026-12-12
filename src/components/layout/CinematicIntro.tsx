"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useExperience } from "@/components/providers/ExperienceProvider";

export function CinematicIntro() {
  const { motionMode } = useExperience();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (motionMode === "lite") return;
    try {
      const seen = sessionStorage.getItem("iu_intro_seen_v2");
      if (!seen) {
        setVisible(true);
        const timer = setTimeout(() => {
          setVisible(false);
          sessionStorage.setItem("iu_intro_seen_v2", "1");
        }, 1850);
        return () => clearTimeout(timer);
      }
    } catch {}
  }, [motionMode]);

  const dismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem("iu_intro_seen_v2", "1");
    } catch {}
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cinematic-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04, filter: "blur(10px)" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          onClick={dismiss}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FAF8F4]/95 backdrop-blur-3xl cursor-pointer select-none px-6"
          aria-label="InteractUp Nexus Cinematic Intro — click to skip"
        >
          <motion.div
            initial={{ scale: 0.72, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center text-center space-y-5"
          >
            <div className="relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="h-24 w-24 rounded-full border border-dashed border-[#D95D39]/45 flex items-center justify-center"
              >
                <div className="h-16 w-16 rounded-full border border-[#B7791F]/35" />
              </motion.div>
              <div className="absolute inset-0 flex items-center justify-center">
                <BrandLogo className="h-11 w-11" />
              </div>
            </div>

            <div className="space-y-1.5 overflow-hidden">
              <motion.div
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.5 }}
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917]"
              >
                INTERACTUP{" "}
                <span className="font-serif-accent italic font-normal text-[#D95D39]">
                  Nexus
                </span>
              </motion.div>
              <motion.div
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.48, duration: 0.5 }}
                className="font-mono-data text-xs tracking-[0.28em] uppercase text-[#57534E]"
              >
                Practice · Participate · Prove
              </motion.div>
            </div>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.2, duration: 1.4, ease: "easeInOut" }}
              className="h-[2px] w-40 origin-left rounded-full bg-gradient-to-r from-[#D95D39] via-[#D4A359] to-[#2F7D63]"
            />

            <span className="font-mono-data text-[10px] uppercase tracking-widest text-[#78716C]">
              Click anywhere to enter
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useExperience } from "@/components/providers/ExperienceProvider";

export function PageTransition3D({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { motionMode } = useExperience();

  if (motionMode === "lite") {
    return <>{children}</>;
  }

  return (
    <div style={{ perspective: "1400px" }}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 20, rotateX: 3, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: "top center" }}
      >
        {children}
      </motion.div>
    </div>
  );
}

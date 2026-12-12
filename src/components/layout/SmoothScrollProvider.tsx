"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/components/providers/ExperienceProvider";

declare global {
  interface Window {
    __iuScrollVelocity?: number;
  }
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const { motionMode } = useExperience();
  const pathname = usePathname();

  useEffect(() => {
    if (motionMode === "lite") {
      window.__iuScrollVelocity = 0;
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      lerp: 0.065,
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.1,
    });

    lenis.on("scroll", (e: { velocity?: number }) => {
      window.__iuScrollVelocity = Math.max(-2.5, Math.min(2.5, (e.velocity ?? 0) * 0.08));
      ScrollTrigger.update();
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      window.__iuScrollVelocity = 0;
      lenis.destroy();
    };
  }, [motionMode, pathname]);

  return <>{children}</>;
}

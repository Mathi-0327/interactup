"use client";

import React, { useMemo, useState } from "react";
import { Download, Sparkles, Ticket } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { playChimeSuccess } from "@/lib/sound";

const TRACKS = ["Orator", "Builder", "Chapter Lead", "Founder", "Immersion Fellow"] as const;

export function NexusPassGenerator({
  defaultName = "Aarav Sharma",
  defaultOrg = "Delhi Technological University",
  rankLabel = "Silver I · Arena Lead",
}: {
  defaultName?: string;
  defaultOrg?: string;
  rankLabel?: string;
}) {
  const [name, setName] = useState(defaultName);
  const [org, setOrg] = useState(defaultOrg);
  const [city, setCity] = useState("New Delhi");
  const [track, setTrack] = useState<(typeof TRACKS)[number]>("Orator");
  const [downloaded, setDownloaded] = useState(false);

  const passId = useMemo(() => {
    const clean = (name || "NXS").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 3) || "NXS";
    const hash = Math.abs(
      (name + org + track)
        .split("")
        .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 9999, 1024)
    );
    return `NXS-2026-${clean}-${String(hash).padStart(4, "0")}`;
  }, [name, org, track]);

  const exportPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 560;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Warm Alabaster + Terracotta + Gold gradient card
    const bg = ctx.createLinearGradient(0, 0, 960, 560);
    bg.addColorStop(0, "#FAF8F4");
    bg.addColorStop(0.6, "#F7EFE5");
    bg.addColorStop(1, "#EFE5D8");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 960, 560);

    // Decorative orbital rings
    ctx.strokeStyle = "rgba(217, 93, 57, 0.22)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(760, 140, 150, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(183, 121, 31, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(760, 140, 110, 0, Math.PI * 2);
    ctx.stroke();

    // Border frame
    ctx.strokeStyle = "rgba(28, 25, 23, 0.14)";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 912, 512);

    // Brand header
    ctx.fillStyle = "#D95D39";
    ctx.font = "bold 20px monospace";
    ctx.fillText("INTERACTUP NEXUS · VERIFIED IDENTITY PASS", 64, 88);

    // Member Name
    ctx.fillStyle = "#1C1917";
    ctx.font = "bold 54px sans-serif";
    ctx.fillText(name || "InteractUp Member", 64, 210);

    // Org + City
    ctx.fillStyle = "#57534E";
    ctx.font = "28px sans-serif";
    ctx.fillText(`${org || "Campus Chapter"} · ${city || "India"}`, 64, 260);

    // Track Pill
    ctx.fillStyle = "#D95D39";
    ctx.fillRect(64, 315, 240, 52);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(track.toUpperCase(), 86, 349);

    // Rank & Pass ID
    ctx.fillStyle = "#2F7D63";
    ctx.font = "bold 22px monospace";
    ctx.fillText(rankLabel, 64, 435);

    ctx.fillStyle = "#1C1917";
    ctx.font = "bold 28px monospace";
    ctx.fillText(passId, 64, 485);

    ctx.fillStyle = "#78716C";
    ctx.font = "18px monospace";
    ctx.fillText("interactup.in · Practice · Participate · Prove", 460, 485);

    const link = document.createElement("a");
    link.download = `${passId.toLowerCase()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    playChimeSuccess();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <GlassCard strong interactive={false} className="p-7 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono-data text-xs font-semibold text-[var(--accent-primary)]">
            <Ticket className="h-3.5 w-3.5" /> NEXUS IDENTITY PASS
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Generate &amp; Export Your Nexus Pass
          </h2>
        </div>
        <button
          type="button"
          onClick={exportPng}
          className="btn-primary-warm inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
        >
          <Download className="h-4 w-4" />
          {downloaded ? "PNG Exported!" : "Download PNG Card"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-glass w-full rounded-xl px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Campus / Organization</label>
            <input
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              className="input-glass w-full rounded-xl px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="input-glass w-full rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Track</label>
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value as (typeof TRACKS)[number])}
                className="input-glass w-full rounded-xl px-3 py-2 text-sm"
              >
                {TRACKS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 3D Tilting Foil Card Preview */}
        <div className="lg:col-span-7">
          <GlassCard className="border-[#B7791F]/40">
            <div
              className="p-6 sm:p-7 rounded-2xl"
              style={{
                background: "linear-gradient(135deg, #FFFDF9 0%, #FAF2E8 58%, #F3E6D8 100%)",
              }}
            >
              <div className="flex items-center justify-between text-[11px] font-mono-data text-[var(--accent-primary)] font-semibold mb-6">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> INTERACTUP NEXUS PASS
                </span>
                <span className="text-[#57534E]">2026–2027</span>
              </div>

              <div className="space-y-1.5">
                <div className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917]">
                  {name || "InteractUp Member"}
                </div>
                <div className="text-sm text-[#57534E]">
                  {org || "Campus Chapter"} · {city || "India"}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#1C1917]/10">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#D95D39] px-3 py-1 text-xs font-semibold text-white">
                    {track}
                  </span>
                  <span className="text-xs font-semibold text-[#2F7D63]">{rankLabel}</span>
                </div>
                <span className="font-mono-data text-xs font-bold text-[#1C1917]">{passId}</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </GlassCard>
  );
}

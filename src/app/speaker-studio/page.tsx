"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Keyboard,
  Mic,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAuth } from "@/components/providers/AuthProvider";
import { SPEAKER_TOPICS } from "@/lib/data";
import { playChimeSuccess, playCountdownTick } from "@/lib/sound";
import {
  analyzeVoiceAndSpeech,
  FILLER_WORDS,
  type AcousticSample,
  type VoiceDiagnosticReport,
} from "@/lib/voiceAnalysis";

const SpeakerRingScene = dynamic(
  () => import("@/components/three/SpeakerRingScene").then((m) => m.SpeakerRingScene),
  { ssr: false }
);

const DURATION_PRESETS = [15, 30, 60, 90, 120];

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function renderAnnotatedTranscript(text: string) {
  if (!text.trim()) return null;
  const words = text.split(/\s+/);
  const singleFillers = new Set(FILLER_WORDS.filter((f) => !f.includes(" ")));

  return words.map((rawWord, idx) => {
    const norm = rawWord.toLowerCase().replace(/[^a-z0-9']/g, "");
    const prevNorm =
      idx > 0 ? words[idx - 1].toLowerCase().replace(/[^a-z0-9']/g, "") : "";
    const isFiller = singleFillers.has(norm);
    const isRepeat = Boolean(norm && norm === prevNorm);

    if (isFiller) {
      return (
        <span
          key={`${idx}-${rawWord}`}
          title="Filler word"
          className="inline-block rounded-md bg-rose-500/15 border border-rose-500/35 px-1.5 py-0.5 mx-0.5 text-rose-700 font-semibold"
        >
          {rawWord}
        </span>
      );
    }
    if (isRepeat) {
      return (
        <span
          key={`${idx}-${rawWord}`}
          title="Repeated word"
          className="inline-block rounded-md bg-[var(--accent-gold-soft)] border border-[#B7791F]/35 px-1.5 py-0.5 mx-0.5 text-[var(--accent-gold)] font-semibold"
        >
          {rawWord}
        </span>
      );
    }
    return <span key={`${idx}-${rawWord}`}>{rawWord} </span>;
  });
}

function SpeakerStudioInner() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const customTopic = searchParams.get("topic");
  const [topicIdx, setTopicIdx] = useState(0);
  const [useCustomTopic, setUseCustomTopic] = useState(true);
  const [mode, setMode] = useState<"voice" | "typed">("voice");

  // Customizable practice duration (default 30s)
  const [targetDuration, setTargetDuration] = useState(30);
  const [phase, setPhase] = useState<"idle" | "countdown" | "recording" | "done">("idle");
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(30);

  // Live audio telemetry
  const [audioLevel, setAudioLevel] = useState(0);
  const [liveDepth, setLiveDepth] = useState(0);
  const [liveClarity, setLiveClarity] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [typedDraft, setTypedDraft] = useState("");
  const [micError, setMicError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [report, setReport] = useState<VoiceDiagnosticReport | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const samplesRef = useRef<AcousticSample[]>([]);
  const longPausesRef = useRef<number[]>([]);
  const silenceStartRef = useRef<number | null>(null);
  const recordStartMsRef = useRef<number>(0);

  const topic = useCustomTopic && customTopic ? customTopic : SPEAKER_TOPICS[topicIdx];

  const cleanupAudio = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    try {
      recognitionRef.current?.stop();
    } catch {}
    recognitionRef.current = null;

    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    } catch {}

    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      void audioCtxRef.current.close();
    }
    audioCtxRef.current = null;
    setAudioLevel(0);
  };

  useEffect(() => () => cleanupAudio(), []);

  const finishSession = async (finalText: string, durationUsed: number) => {
    cleanupAudio();
    playChimeSuccess();
    const safeUsed = Math.max(1, durationUsed);

    const diagnostic = analyzeVoiceAndSpeech({
      transcript: finalText,
      durationSec: safeUsed,
      mode,
      samples: samplesRef.current,
      longPauseTimestamps: longPausesRef.current,
    });
    setReport(diagnostic);
    setPhase("done");

    if (user) {
      try {
        const res = await fetch("/api/speaker-studio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic,
            durationSec: safeUsed,
            wordCount: diagnostic.wordCount,
            wpm: diagnostic.wpm,
            fillerCount: diagnostic.fillerCount,
            pauseRatio: diagnostic.pauseRatio,
            mode,
            transcriptPreview:
              finalText.slice(0, 380) || "(Audio drill without speech transcript)",
            stageVerdict: diagnostic.stageVerdict,
            depthScore: diagnostic.depthScore,
            textureLabel: diagnostic.textureLabel,
          }),
        });
        if (res.ok) {
          setSavedBanner("Session diagnostics saved to your Member Dashboard & streak.");
        }
      } catch {}
    }
  };

  const startVoiceCapture = async () => {
    setMicError(null);
    samplesRef.current = [];
    longPausesRef.current = [];
    silenceStartRef.current = null;
    audioChunksRef.current = [];
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Record local audio for playback review
      if (typeof MediaRecorder !== "undefined") {
        try {
          const recorder = new MediaRecorder(stream);
          recorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
          };
          recorder.onstop = () => {
            if (audioChunksRef.current.length > 0) {
              const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
              setAudioUrl(URL.createObjectURL(blob));
            }
          };
          recorder.start();
          mediaRecorderRef.current = recorder;
        } catch {}
      }

      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      const freqBuf = new Uint8Array(analyser.frequencyBinCount);
      const timeBuf = new Uint8Array(analyser.fftSize);
      const nyquist = ctx.sampleRate / 2;
      const binHz = nyquist / analyser.frequencyBinCount;

      const lowStart = Math.max(1, Math.floor(85 / binHz));
      const lowEnd = Math.min(freqBuf.length - 1, Math.ceil(300 / binHz));
      const midStart = Math.min(freqBuf.length - 1, Math.floor(1000 / binHz));
      const midEnd = Math.min(freqBuf.length - 1, Math.ceil(4000 / binHz));
      const voiceMax = Math.min(freqBuf.length - 1, Math.ceil(4500 / binHz));

      let lastSamplePush = 0;

      const sampleLoop = () => {
        analyser.getByteFrequencyData(freqBuf);
        analyser.getByteTimeDomainData(timeBuf);

        // Compute normalized RMS from time domain
        let sumSq = 0;
        for (let i = 0; i < timeBuf.length; i++) {
          const norm = (timeBuf[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.min(1, Math.sqrt(sumSq / timeBuf.length) * 2.6);

        let lowSum = 0;
        let midSum = 0;
        let totalSum = 0;
        let weightedHz = 0;

        for (let i = lowStart; i <= voiceMax; i++) {
          const v = freqBuf[i];
          totalSum += v;
          weightedHz += v * (i * binHz);
          if (i <= lowEnd) lowSum += v;
          if (i >= midStart && i <= midEnd) midSum += v;
        }

        const safeTotal = Math.max(1, totalSum);
        const lowBandRatio = lowSum / safeTotal;
        const presenceRatio = midSum / safeTotal;
        const spectralCentroidHz = weightedHz / safeTotal;

        setAudioLevel(rms);
        if (rms >= 0.035) {
          setLiveDepth(Math.min(100, Math.round(lowBandRatio * 210)));
          setLiveClarity(Math.min(100, Math.round(presenceRatio * 240)));
        }

        const now = performance.now();
        if (now - lastSamplePush >= 120) {
          lastSamplePush = now;
          const elapsedSec = recordStartMsRef.current
            ? Math.round((now - recordStartMsRef.current) / 1000)
            : 0;

          samplesRef.current.push({
            rms,
            lowBandRatio,
            presenceRatio,
            spectralCentroidHz,
            timestampSec: elapsedSec,
          });

          // Track awkward continuous silences > 1.8s after speech begins
          if (recordStartMsRef.current > 0 && samplesRef.current.length > 6) {
            if (rms < 0.035) {
              if (silenceStartRef.current === null) silenceStartRef.current = now;
            } else {
              if (silenceStartRef.current !== null && now - silenceStartRef.current >= 1800) {
                longPausesRef.current.push(elapsedSec);
              }
              silenceStartRef.current = null;
            }
          }
        }

        rafRef.current = requestAnimationFrame(sampleLoop);
      };
      sampleLoop();

      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const SpeechCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (SpeechCtor) {
        const rec = new SpeechCtor();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-IN";
        rec.onresult = (ev) => {
          let full = "";
          for (let i = 0; i < ev.results.length; i++) {
            full += `${ev.results[i][0].transcript} `;
          }
          setTranscript(full.trim());
        };
        rec.onerror = () => {};
        rec.start();
        recognitionRef.current = rec;
      }
      return true;
    } catch {
      setMicError(
        "Microphone permission was blocked or unavailable. Switched to Typed Mode so you can still practice and inspect your speech mistakes."
      );
      setMode("typed");
      return false;
    }
  };

  const handleStart = async () => {
    setSavedBanner(null);
    setReport(null);
    setTranscript("");
    setTypedDraft("");
    setTimeLeft(targetDuration);
    setCountdown(3);

    if (mode === "voice") {
      await startVoiceCapture();
    }
    setPhase("countdown");
  };

  useEffect(() => {
    if (phase !== "countdown") return;
    if (countdown <= 0) {
      playChimeSuccess();
      recordStartMsRef.current = performance.now();
      setPhase("recording");
      return;
    }
    playCountdownTick();
    const id = setTimeout(() => setCountdown((c) => c - 1), 850);
    return () => clearTimeout(id);
  }, [phase, countdown]);

  useEffect(() => {
    if (phase !== "recording") return;
    if (timeLeft <= 0) {
      const text = mode === "voice" ? transcript : typedDraft;
      void finishSession(text, targetDuration);
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timeLeft]);

  const activeText = mode === "voice" ? transcript : typedDraft;
  const isBusy = phase === "recording" || phase === "countdown";

  const annotatedContent = useMemo(
    () => renderAnnotatedTranscript(activeText),
    [activeText]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono-data text-xs uppercase tracking-widest text-[var(--accent-primary)]">
              IMPROMPTU PRACTICE STUDIO
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold mt-1">
              Speaker Studio
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setMode("voice")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                mode === "voice" ? "bg-[#D95D39] text-white" : "glass-pill"
              }`}
            >
              <Mic className="h-3.5 w-3.5" /> Voice Mode
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setMode("typed")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                mode === "typed" ? "bg-[#D95D39] text-white" : "glass-pill"
              }`}
            >
              <Keyboard className="h-3.5 w-3.5" /> Typed Mode
            </button>
          </div>
        </div>

        {/* Customizable Practice Duration Bar */}
        <GlassCard interactive={false} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Clock className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>Practice Duration:</span>
            <span className="font-mono-data font-bold text-[var(--accent-primary)]">
              {targetDuration}s
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {DURATION_PRESETS.map((sec) => (
              <button
                key={sec}
                type="button"
                disabled={isBusy}
                onClick={() => {
                  setTargetDuration(sec);
                  setTimeLeft(sec);
                }}
                className={`rounded-full px-3 py-1 font-mono-data text-xs font-semibold transition ${
                  targetDuration === sec
                    ? "bg-[#D95D39] text-white"
                    : "glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                } disabled:opacity-50`}
              >
                {sec}s{sec === 30 ? " (Default)" : ""}
              </button>
            ))}
            <div className="flex items-center gap-2 pl-2">
              <input
                type="range"
                min={10}
                max={180}
                step={5}
                disabled={isBusy}
                value={targetDuration}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setTargetDuration(val);
                  setTimeLeft(val);
                }}
                aria-label="Custom practice duration in seconds"
                className="w-28 accent-[#D95D39]"
              />
              <span className="font-mono-data text-[11px] text-[var(--text-muted)]">10–180s</span>
            </div>
          </div>
        </GlassCard>

        {/* Topic Card */}
        <GlassCard
          interactive={false}
          className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="font-mono-data text-[11px] text-[var(--accent-primary)]">
              IMPROMPTU PROMPT
            </div>
            <div className="font-display text-xl sm:text-2xl font-bold">&ldquo;{topic}&rdquo;</div>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              setUseCustomTopic(false);
              setTopicIdx((i) => (i + 1) % SPEAKER_TOPICS.length);
            }}
            className="glass-pill inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold shrink-0 hover:bg-[var(--surface-subtle)] disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" /> New Topic
          </button>
        </GlassCard>

        {micError && (
          <div className="rounded-xl border border-[#B7791F]/35 bg-[var(--accent-gold-soft)] p-3.5 text-xs text-[var(--accent-gold)]">
            {micError}
          </div>
        )}

        {/* Vocal Resonator + Live Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 relative">
            <SpeakerRingScene
              level={audioLevel}
              active={phase === "recording"}
              progress={
                phase === "recording"
                  ? (targetDuration - timeLeft) / Math.max(1, targetDuration)
                  : phase === "done"
                  ? 1
                  : 0
              }
            />
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              {phase === "countdown" ? (
                <div className="font-display text-6xl font-bold text-[var(--accent-primary)]">
                  {countdown}
                </div>
              ) : (
                <>
                  <div className="font-mono-data text-4xl font-bold">{timeLeft}s</div>
                  <div className="font-mono-data text-[11px] uppercase tracking-widest text-[var(--text-secondary)]">
                    {phase === "recording" ? "LISTENING" : phase === "done" ? "COMPLETE" : "READY"}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {/* Real-time Voice Depth & Clarity Meters while speaking */}
            {mode === "voice" && (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-3">
                  <div className="flex justify-between font-mono-data text-[10px] text-[var(--text-muted)] mb-1">
                    <span>VOICE DEPTH (85–300Hz)</span>
                    <span>{liveDepth}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--glass-border)] overflow-hidden">
                    <div
                      className="h-full bg-[#D95D39] transition-all duration-150"
                      style={{ width: `${phase === "recording" ? liveDepth : 0}%` }}
                    />
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-3">
                  <div className="flex justify-between font-mono-data text-[10px] text-[var(--text-muted)] mb-1">
                    <span>CLARITY PRESENCE (1–4kHz)</span>
                    <span>{liveClarity}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--glass-border)] overflow-hidden">
                    <div
                      className="h-full bg-[#2F7D63] transition-all duration-150"
                      style={{ width: `${phase === "recording" ? liveClarity : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {mode === "typed" ? (
              <div>
                <label className="block text-xs font-mono-data text-[var(--text-secondary)] mb-2">
                  TYPED PRACTICE MODE ({targetDuration}S RESPONSE)
                </label>
                <textarea
                  rows={5}
                  disabled={phase !== "recording"}
                  value={typedDraft}
                  onChange={(e) => setTypedDraft(e.target.value)}
                  placeholder={
                    phase === "recording"
                      ? `Type your ${targetDuration}-second response right now...`
                      : `Press Start ${targetDuration}s Session to begin...`
                  }
                  className="w-full rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-input)] p-4 text-sm focus:border-[#D95D39] focus:outline-none"
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-input)] p-5 min-h-[140px] space-y-2">
                <div className="flex items-center gap-2 font-mono-data text-[11px] text-[var(--accent-primary)]">
                  <Volume2 className="h-3.5 w-3.5" /> LIVE CAPTION TRANSCRIPT (LOCAL)
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {transcript ||
                    (phase === "recording"
                      ? "Listening... speak naturally into your microphone. You can finish early anytime."
                      : `Press Start ${targetDuration}s Session, speak freely, and get full voice depth, texture & mistake diagnostics.`)}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {phase === "idle" || phase === "done" ? (
                <button
                  type="button"
                  onClick={() => void handleStart()}
                  className="btn-primary-warm inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                >
                  <Mic className="h-4 w-4" />
                  {phase === "done"
                    ? `Practice Again (${targetDuration}s)`
                    : `Start ${targetDuration}s Session`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    void finishSession(activeText, Math.max(1, targetDuration - timeLeft))
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  <Square className="h-4 w-4" /> Finish &amp; Analyze Speech
                </button>
              )}

              {phase === "done" && (
                <button
                  type="button"
                  onClick={() => {
                    setPhase("idle");
                    setTimeLeft(targetDuration);
                    setTranscript("");
                    setTypedDraft("");
                    setReport(null);
                  }}
                  className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm"
                >
                  <RotateCcw className="h-4 w-4" /> Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* COMPLETE POST-SPEECH DIAGNOSTIC REPORT */}
      {phase === "done" && report && (
        <div className="space-y-6">
          {/* Current Stage Verdict + Playback */}
          <GlassCard strong interactive={false} className="p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 font-mono-data text-xs font-semibold text-[var(--accent-primary)]">
                  <Sparkles className="h-3.5 w-3.5" /> CURRENT VOICE STAGE
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold">
                  {report.stageVerdict}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">{report.stageSummary}</p>
              </div>
              {audioUrl && (
                <div className="shrink-0 space-y-1">
                  <div className="font-mono-data text-[10px] text-[var(--text-muted)]">
                    PLAYBACK YOUR VOICE (BROWSER LOCAL)
                  </div>
                  <audio controls src={audioUrl} className="h-10 max-w-xs" />
                </div>
              )}
            </div>

            {/* Acoustic Voice Texture, Depth & Pacing Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-4">
                <div className="font-mono-data text-[10px] text-[var(--text-muted)]">VOICE DEPTH</div>
                <div className="font-display text-base font-bold mt-1">{report.depthLabel}</div>
                {mode === "voice" && (
                  <div className="text-[11px] font-mono-data text-[var(--accent-primary)] mt-0.5">
                    {report.depthScore}/100
                  </div>
                )}
              </div>
              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-4">
                <div className="font-mono-data text-[10px] text-[var(--text-muted)]">VOICE TEXTURE</div>
                <div className="font-display text-base font-bold mt-1">{report.textureLabel}</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">Vocal clarity</div>
              </div>
              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-4">
                <div className="font-mono-data text-[10px] text-[var(--text-muted)]">MODULATION</div>
                <div className="font-display text-base font-bold mt-1">{report.modulationLabel}</div>
                {mode === "voice" && (
                  <div className="text-[11px] font-mono-data text-[var(--accent-sage)] mt-0.5">
                    Range {report.dynamicRangeScore}/100
                  </div>
                )}
              </div>
              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-4">
                <div className="font-mono-data text-[10px] text-[var(--text-muted)]">PACING</div>
                <div className="font-display text-2xl font-bold text-[var(--accent-primary)] mt-1">
                  {report.wpm} WPM
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">Target: 115–160</div>
              </div>
              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-4">
                <div className="font-mono-data text-[10px] text-[var(--text-muted)]">FILLERS</div>
                <div className="font-display text-2xl font-bold text-[var(--accent-gold)] mt-1">
                  {report.fillerCount}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{report.wordCount} words</div>
              </div>
              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-4">
                <div className="font-mono-data text-[10px] text-[var(--text-muted)]">PAUSE RATIO</div>
                <div className="font-display text-2xl font-bold mt-1">
                  {Math.round(report.pauseRatio * 100)}%
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{report.durationSec}s spoken</div>
              </div>
            </div>

            {/* Annotated Mistake Transcript */}
            {activeText.trim() && (
              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-input)] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-data text-xs font-semibold text-[var(--text-primary)]">
                    WHERE YOU SPOKE · MISTAKE HIGHLIGHTING
                  </span>
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded bg-rose-500/40 border border-rose-500" />
                      Filler word
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded bg-[#B7791F]/40 border border-[#B7791F]" />
                      Repeated word
                    </span>
                  </div>
                </div>
                <p className="text-sm leading-loose text-[var(--text-secondary)]">
                  {annotatedContent}
                </p>
              </div>
            )}

            {/* Mistakes vs Strengths & Next Steps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-5 space-y-3">
                <div className="flex items-center gap-2 font-mono-data text-xs font-semibold text-rose-700">
                  <AlertTriangle className="h-4 w-4" /> MISTAKES &amp; AREAS TO IMPROVE
                </div>
                {report.mistakes.length === 0 ? (
                  <p className="text-sm text-[var(--accent-sage)] font-medium">
                    No major delivery mistakes flagged in this session!
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {report.mistakes.map((m, idx) => (
                      <li key={idx} className="text-xs space-y-0.5">
                        <div className="font-semibold text-[var(--text-primary)]">{m.label}</div>
                        <div className="text-[var(--text-secondary)]">{m.detail}</div>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="pt-2 border-t border-[var(--glass-border)] space-y-1.5">
                  <div className="font-mono-data text-[10px] uppercase text-[var(--text-muted)]">
                    Actionable Coaching
                  </div>
                  {report.improvements.map((imp) => (
                    <div key={imp} className="text-xs text-[var(--text-secondary)]">
                      • {imp}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-5 space-y-3">
                <div className="flex items-center gap-2 font-mono-data text-xs font-semibold text-[var(--accent-sage)]">
                  <CheckCircle2 className="h-4 w-4" /> WHAT IS WORKING WELL
                </div>
                {report.strengths.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Complete a longer 30s–60s run to unlock strength benchmarks.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {report.strengths.map((st) => (
                      <li key={st} className="flex items-start gap-2 text-xs text-[var(--text-primary)]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-sage)] mt-0.5 shrink-0" />
                        <span>{st}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {savedBanner ? (
              <div className="text-xs text-[var(--accent-sage)] font-medium">{savedBanner}</div>
            ) : (
              !user && (
                <div className="text-xs text-[var(--text-secondary)]">
                  <Link
                    href="/login?next=/speaker-studio"
                    className="text-[var(--accent-primary)] hover:underline font-semibold"
                  >
                    Sign in
                  </Link>{" "}
                  to save Speaker Studio diagnostics and track your progress over time.
                </div>
              )
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
}

export default function SpeakerStudioPage() {
  return (
    <Suspense
      fallback={<div className="mx-auto max-w-6xl px-4 py-12 text-sm">Loading Speaker Studio...</div>}
    >
      <SpeakerStudioInner />
    </Suspense>
  );
}

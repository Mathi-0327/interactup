export interface AcousticSample {
  rms: number;
  lowBandRatio: number; // 85-300 Hz vocal depth/body ratio
  presenceRatio: number; // 1000-4000 Hz vocal clarity/brightness ratio
  spectralCentroidHz: number;
  timestampSec: number;
}

export interface MistakeItem {
  kind: "filler" | "repetition" | "long_pause" | "pace" | "projection";
  label: string;
  detail: string;
}

export interface VoiceDiagnosticReport {
  durationSec: number;
  wordCount: number;
  wpm: number;
  fillerCount: number;
  topFillers: { word: string; count: number }[];
  repeatedWords: string[];
  pauseRatio: number;
  longPauseTimestamps: number[];
  depthLabel: "Deep & Grounded" | "Balanced Tone" | "Light / Needs Breath Support" | "Typed Mode (No Mic)";
  depthScore: number; // 0-100 measured from low-mid resonance
  textureLabel: "Crisp & Clear" | "Warm & Smooth" | "Soft / Needs Projection" | "Typed Mode (No Mic)";
  modulationLabel: "Dynamic & Expressive" | "Steady Control" | "Flat / Low Variation" | "Typed Mode (No Mic)";
  dynamicRangeScore: number; // 0-100
  stageVerdict: "Stage Ready · Strong Delivery" | "Developing Clarity" | "Needs Practice · Warm-Up Stage";
  stageSummary: string;
  mistakes: MistakeItem[];
  improvements: string[];
  strengths: string[];
}

export const FILLER_WORDS = [
  "um",
  "uh",
  "erm",
  "like",
  "basically",
  "actually",
  "literally",
  "you know",
  "i mean",
  "sort of",
  "kind of",
  "so",
];

export function analyzeVoiceAndSpeech({
  transcript,
  durationSec,
  mode,
  samples,
  longPauseTimestamps,
}: {
  transcript: string;
  durationSec: number;
  mode: "voice" | "typed";
  samples: AcousticSample[];
  longPauseTimestamps: number[];
}): VoiceDiagnosticReport {
  const clean = transcript.trim();
  const rawTokens = clean ? clean.split(/\s+/).filter(Boolean) : [];
  const wordCount = rawTokens.length;
  const safeDuration = Math.max(1, durationSec);
  const wpm = Math.round((wordCount / safeDuration) * 60);

  // 1. Detect exact filler words & counts
  const lowerText = ` ${clean.toLowerCase()} `;
  const fillerCountsMap: Record<string, number> = {};
  let fillerCount = 0;

  for (const filler of FILLER_WORDS) {
    const escaped = filler.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = lowerText.match(new RegExp(`\\b${escaped}\\b`, "g"));
    if (matches && matches.length > 0) {
      fillerCountsMap[filler] = matches.length;
      fillerCount += matches.length;
    }
  }

  const topFillers = Object.entries(fillerCountsMap)
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count);

  // 2. Detect accidental consecutive word repetitions ("the the", "I I")
  const repeatedWords: string[] = [];
  for (let i = 1; i < rawTokens.length; i++) {
    const prev = rawTokens[i - 1].toLowerCase().replace(/[^a-z0-9]/g, "");
    const curr = rawTokens[i].toLowerCase().replace(/[^a-z0-9]/g, "");
    if (prev && prev === curr && !repeatedWords.includes(curr)) {
      repeatedWords.push(curr);
    }
  }

  // 3. Acoustic DSP analysis from microphone samples
  let pauseRatio = 0.14;
  let depthScore = 0;
  let dynamicRangeScore = 0;
  let depthLabel: VoiceDiagnosticReport["depthLabel"] = "Typed Mode (No Mic)";
  let textureLabel: VoiceDiagnosticReport["textureLabel"] = "Typed Mode (No Mic)";
  let modulationLabel: VoiceDiagnosticReport["modulationLabel"] = "Typed Mode (No Mic)";

  const voiced = samples.filter((s) => s.rms >= 0.035);
  if (mode === "voice" && samples.length > 0) {
    const silentCount = samples.length - voiced.length;
    pauseRatio = Number((silentCount / samples.length).toFixed(2));

    if (voiced.length > 0) {
      const avgLow = voiced.reduce((acc, s) => acc + s.lowBandRatio, 0) / voiced.length;
      const avgPresence = voiced.reduce((acc, s) => acc + s.presenceRatio, 0) / voiced.length;
      const avgRms = voiced.reduce((acc, s) => acc + s.rms, 0) / voiced.length;

      // Variance in RMS loudness -> vocal modulation
      const rmsVar =
        voiced.reduce((acc, s) => acc + Math.pow(s.rms - avgRms, 2), 0) / voiced.length;
      const rmsStd = Math.sqrt(rmsVar);

      depthScore = Math.min(100, Math.max(10, Math.round(avgLow * 210)));
      dynamicRangeScore = Math.min(100, Math.max(10, Math.round(rmsStd * 620)));

      if (depthScore >= 60) depthLabel = "Deep & Grounded";
      else if (depthScore >= 36) depthLabel = "Balanced Tone";
      else depthLabel = "Light / Needs Breath Support";

      if (avgRms < 0.08) {
        textureLabel = "Soft / Needs Projection";
      } else if (avgPresence >= 0.24) {
        textureLabel = "Crisp & Clear";
      } else {
        textureLabel = "Warm & Smooth";
      }

      if (dynamicRangeScore >= 52) modulationLabel = "Dynamic & Expressive";
      else if (dynamicRangeScore >= 26) modulationLabel = "Steady Control";
      else modulationLabel = "Flat / Low Variation";
    } else {
      depthLabel = "Light / Needs Breath Support";
      textureLabel = "Soft / Needs Projection";
      modulationLabel = "Flat / Low Variation";
    }
  }

  // 4. Compile exact mistakes & actionable improvements
  const mistakes: MistakeItem[] = [];
  const improvements: string[] = [];
  const strengths: string[] = [];

  if (wordCount === 0) {
    mistakes.push({
      kind: "projection",
      label: "No speech transcript captured",
      detail:
        mode === "voice"
          ? "Speak closer to the microphone or verify browser speech recognition support."
          : "No response text was entered during the timer.",
    });
  }

  if (topFillers.length > 0) {
    mistakes.push({
      kind: "filler",
      label: `${fillerCount} filler word${fillerCount > 1 ? "s" : ""} detected`,
      detail: `Most frequent: "${topFillers
        .slice(0, 3)
        .map((f) => `${f.word} (${f.count}×)`)
        .join(", ")}".`,
    });
    improvements.push(
      `Replace "${topFillers[0].word}" with a silent 0.5-second breath pause to sound sharper.`
    );
  } else if (wordCount >= 12) {
    strengths.push("Zero filler words — clean sentence transitions.");
  }

  if (repeatedWords.length > 0) {
    mistakes.push({
      kind: "repetition",
      label: `Repeated words: "${repeatedWords.join('", "')}"`,
      detail: "Stumbling or repeating consecutive words signals rushed phrasing.",
    });
    improvements.push("Slow down slightly at the start of new clauses to avoid word stumbles.");
  }

  if (wordCount > 0 && wpm > 168) {
    mistakes.push({
      kind: "pace",
      label: `Too fast (${wpm} WPM)`,
      detail: "Ideal persuasive speaking sits around 120–155 WPM.",
    });
    improvements.push("Pause at commas and drop your pace by ~15% so key points land cleanly.");
  } else if (wordCount > 0 && wpm < 100) {
    mistakes.push({
      kind: "pace",
      label: `Too slow / fragmented (${wpm} WPM)`,
      detail: "Long gaps between thoughts lower momentum.",
    });
    improvements.push("Use a 3-point mental frame (Point → Example → Takeaway) to keep flow steady.");
  } else if (wordCount >= 12) {
    strengths.push(`Well-paced delivery (${wpm} WPM — right in the clear 115–160 WPM zone).`);
  }

  if (mode === "voice") {
    if (longPauseTimestamps.length > 0) {
      mistakes.push({
        kind: "long_pause",
        label: `${longPauseTimestamps.length} awkward hesitation gap${
          longPauseTimestamps.length > 1 ? "s" : ""
        }`,
        detail: `Long silences (>1.8s) detected around ${longPauseTimestamps
          .slice(0, 4)
          .map((t) => `${t}s`)
          .join(", ")}.`,
      });
      improvements.push("Bridge thinking gaps with structured signposts like 'First...' or 'Specifically...'.");
    }

    if (textureLabel === "Soft / Needs Projection") {
      mistakes.push({
        kind: "projection",
        label: "Low vocal projection",
        detail: "Average mic energy was quiet, making delivery sound hesitant.",
      });
      improvements.push("Project from your diaphragm and articulate end consonants clearly.");
    } else {
      strengths.push(`Vocal clarity & texture: ${textureLabel}.`);
    }

    if (depthLabel === "Light / Needs Breath Support") {
      improvements.push(
        "Drop your pitch slightly at the end of sentences for stronger vocal depth and authority."
      );
    } else {
      strengths.push(`Vocal resonance & depth: ${depthLabel} (${depthScore}/100).`);
    }

    if (modulationLabel === "Flat / Low Variation") {
      improvements.push("Vary emphasis on 1–2 power words per sentence to avoid a monotone cadence.");
    } else if (modulationLabel === "Dynamic & Expressive") {
      strengths.push("Strong vocal contrast and emphasis modulation.");
    }
  }

  // 5. Stage Verdict
  let scorePoints = 0;
  if (wordCount >= 15) scorePoints += 25;
  if (wpm >= 110 && wpm <= 165) scorePoints += 25;
  if (fillerCount <= 2) scorePoints += 20;
  if (repeatedWords.length === 0) scorePoints += 10;
  if (mode === "typed" || (textureLabel !== "Soft / Needs Projection" && longPauseTimestamps.length <= 1)) {
    scorePoints += 20;
  }

  let stageVerdict: VoiceDiagnosticReport["stageVerdict"];
  let stageSummary: string;

  if (wordCount === 0) {
    stageVerdict = "Needs Practice · Warm-Up Stage";
    stageSummary = "No words were captured. Try another round speaking clearly or in Typed mode.";
  } else if (scorePoints >= 80) {
    stageVerdict = "Stage Ready · Strong Delivery";
    stageSummary =
      "Your pacing, vocal clarity, and composure are ready for live debates and interviews.";
  } else if (scorePoints >= 50) {
    stageVerdict = "Developing Clarity";
    stageSummary =
      "Solid foundation—tighten the flagged filler habits or projection gaps below to hit Stage Ready.";
  } else {
    stageVerdict = "Needs Practice · Warm-Up Stage";
    stageSummary =
      "Good first rep. Focus on pacing and eliminating hesitations on your next practice run.";
  }

  if (improvements.length === 0) {
    improvements.push("Great control—try increasing the timer to 60s or 90s for deeper storytelling.");
  }

  return {
    durationSec: safeDuration,
    wordCount,
    wpm,
    fillerCount,
    topFillers,
    repeatedWords,
    pauseRatio,
    longPauseTimestamps,
    depthLabel,
    depthScore,
    textureLabel,
    modulationLabel,
    dynamicRangeScore,
    stageVerdict,
    stageSummary,
    mistakes,
    improvements,
    strengths,
  };
}

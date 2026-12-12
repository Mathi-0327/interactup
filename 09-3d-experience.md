# 09 — 3D Experience & Animation Architecture

## Technique evaluation
| Technique | Verdict | Why |
|---|---|---|
| Three.js + React Three Fiber + Drei | **Use** | Fits React/Next stack, declarative scenes, Drei gives helpers (Preload, AdaptiveDpr, PerformanceMonitor) |
| WebGL2 | **Baseline** | Universal support |
| WebGPU | **Skip for v1** (progressive enhancement later) | Adds risk; no visible benefit for ~2k nodes |
| Custom GLSL (small) | **Use** | Edge glow/fresnel + node pulse; keeps cost low |
| TSL | Skip | Tied to WebGPU path |
| GPU particles | **Limited** | Ambient dust ≤1.5k points via `Points` |
| Instanced meshes | **Use** | Nodes (single draw call) |
| PBR, HDR env map | **Use lightly** | One small (≤200 KB) HDR/KTX2 env for metallic sheen |
| Bloom | **Desktop only, subtle** | Selective on ember nodes |
| DoF, SSAO | **Skip** | Cost > value |
| Raycasting | **Use** | Node hover/labels |
| Scroll-driven 3D | **Use** | Core storytelling |
| CSS 3D transforms | **Use** | Card tilts, poster parallax fallback |
| GSAP + ScrollTrigger | **Use** | Timelines, scroll scrub, text reveals |
| Motion (framer) | **Use for UI** | Route/presence transitions; do not mix with GSAP on same element |
Lenis smooth-scroll: optional; disable under reduced-motion and on touch.

## Scene 1 — Hero Nexus (P0)
- **Purpose:** show InteractUp as an ecosystem connecting 4 groups. **Concept:** sculptural graph, ~120 nodes in 4 color-coded clusters (Students/silver, Institutions/signal, Companies/white, Opportunities/ember), edges as thin lines; slow rotation.
- **Geometry:** `InstancedMesh` icosahedron (detail 1) nodes; `LineSegments` edges (≤300); `Points` dust 1,500 desktop / 400 mobile.
- **Materials:** MeshStandardMaterial (metalness .6, roughness .35) + env map; edges LineBasicMaterial opacity .35; ember nodes emissive with selective bloom.
- **Lighting:** env map + one directional key (top-left, warm white) + weak rim (signal-300).
- **Camera:** perspective 35° FOV, position (0, 0.4, 9), look at origin.
- **Animation timeline:** 0–1.2 s nodes scale in staggered (ease out); idle rotation 0.03 rad/s; edge pulse every 6 s.
- **Scroll:** camera dolly z 9 → 6 over first viewport; scene fades to 0.3 opacity as hero leaves.
- **Mouse:** group rotates toward pointer ≤6° (lerp .06); node hover → label via raycast (throttled 30 Hz).
- **Touch:** no tilt; device orientation NOT used; tap node shows label. **Assets:** procedural geometry (0 KB) + env map KTX2. **Budget:** ≤ 40k tris, ≤ 12 draw calls, chunk ≤ 300 KB gz.
- **Mobile fallback:** 60 nodes, no bloom, DPR ≤1.5, no dust. **Reduced-motion:** static frame render once, no rotation/dolly. **No WebGL:** pre-rendered WebP poster (≤80 KB) + CSS parallax-free layout.

## Scene 2 — Scroll Story (P0/P1), same canvas morphing
Four chapters pinned via ScrollTrigger (≈ 400vh total). Text panels are real DOM (accessible), scene is decoration.
| Chapter | Copy intent | Scene change |
|---|---|---|
| 1 Spark | Practice speaking | One cluster highlights, others dim, camera pushes to Students |
| 2 Connect | Colleges and communities | Edges draw between Student and Institution clusters (stroke-dash animate) |
| 3 Collaborate | Companies and live projects | Company cluster joins; ember "opportunity" nodes travel along edges |
| 4 Prove | Verified achievements | Graph contracts into a ring (portfolio badge); camera pulls back; CTA |
Tied to verified facts only; no numbers in 3D scenes.

## Scene 3 — Orbital navigation / Committee (P1)
Nodes on 2–3 orbit rings = site sections or members; hover/focus enlarges; click navigates. **Accessibility:** parallel `<nav>` list always in DOM; orbital is `aria-hidden` with keyboard-equivalent list. Reuses audit's "3D orbital" concept. Mobile: list only.

## Scene 4 — Feature illustrations (P1)
4–6 tiny canvases (one shared WebGL context via Drei `View`) showing rotating low-poly icons per program; load on intersection; ≤ 60 KB GLB each (Meshopt), static SVG fallback.

## Scene 5 — Speaker Studio ring (P1)
Circular waveform (instanced bars on ring) driven by AnalyserNode; 64 bars; paused when tab hidden. Fallback: 2D canvas bars.

## Micro-interactions
Magnetic CTA (radius 80px, max 8px shift, desktop pointer only); card tilt ≤4°; text reveal by line (clip + translateY, 600 ms, stagger 60 ms); subtle parallax ≤24 px; page transition crossfade 250 ms. All disabled or reduced under `prefers-reduced-motion`.

## Storyboard (home, 10 s idle + scroll)
1. 0.0 s dark screen, headline lines reveal. 2. 0.4 s nodes bloom outward. 3. 1.5 s CTA fades in. 4. Scroll 0–100vh: dolly in, hero text lifts. 5. Chapters 1–4 as above. 6. Exit: scene crossfades to paper-50 section; 3D unmounts (`frameloop` set to `never`, dispose geometries/materials).

## Engine rules
`frameloop="demand"` when idle and reduced-motion; `PerformanceMonitor` lowers DPR/effects if FPS < 45; single Canvas for the home page; pause on `visibilitychange`; dispose on unmount; dynamic `import()` after first paint (`next/dynamic`, `ssr:false`). Detect capability: try WebGL2 → else poster.

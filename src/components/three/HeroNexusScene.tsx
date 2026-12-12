"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { useExperience } from "@/components/providers/ExperienceProvider";

interface NexusSceneProps {
  activeChapter?: number; // -1 = hero overview, 0..3 = scroll story chapters
  className?: string;
}

const RIBBON_CONFIG = [
  { color: "#D95D39", emissive: "#D95D39", phase: 0, amp: 0.72, radius: 1.95 },
  { color: "#B7791F", emissive: "#D4A359", phase: 2.09, amp: 0.56, radius: 1.55 },
  { color: "#2F7D63", emissive: "#2F7D63", phase: 4.18, amp: 0.44, radius: 2.35 },
];

function DynamicRibbon({
  config,
  index,
  activeChapter,
}: {
  config: (typeof RIBBON_CONFIG)[number];
  index: number;
  activeChapter: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const segments = 72;
  const radialSegs = 10;

  // Pre-build a smooth closed/open TubeGeometry buffer we update smoothly via vertex deformation
  // Wait: updating vertex positions on a parametric ribbon mesh avoids geometry allocations per frame!
  const { geometry, baseParams } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertsPerRing = radialSegs + 1;
    const totalVerts = (segments + 1) * vertsPerRing;
    const positions = new Float32Array(totalVerts * 3);
    const normals = new Float32Array(totalVerts * 3);
    const indices: number[] = [];

    for (let i = 0; i < segments; i++) {
      for (let j = 0; j < radialSegs; j++) {
        const a = i * vertsPerRing + j;
        const b = (i + 1) * vertsPerRing + j;
        const c = (i + 1) * vertsPerRing + (j + 1);
        const d = i * vertsPerRing + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
    geo.setIndex(indices);
    return { geometry: geo, baseParams: { vertsPerRing } };
  }, []);

  const morphRef = useRef({ knot: 0, wave: 1, arch: 0, ring: 0 });

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(1, delta * 3.5);

    // Target weights per story chapter
    const tKnot = activeChapter === 0 ? 1 : 0;
    const tWave = activeChapter === -1 || activeChapter === 0 ? 1 : 0;
    const tArch = activeChapter === 1 || activeChapter === 2 ? 1 : 0;
    const tRing = activeChapter === 3 ? 1 : 0;

    morphRef.current.knot = THREE.MathUtils.lerp(morphRef.current.knot, tKnot, dt);
    morphRef.current.wave = THREE.MathUtils.lerp(morphRef.current.wave, tWave, dt);
    morphRef.current.arch = THREE.MathUtils.lerp(morphRef.current.arch, tArch, dt);
    morphRef.current.ring = THREE.MathUtils.lerp(morphRef.current.ring, tRing, dt);

    const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const normAttr = geometry.getAttribute("normal") as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const nArr = normAttr.array as Float32Array;

    const { knot, wave, arch, ring } = morphRef.current;
    const tubeW = 0.068;
    const tubeH = 0.022;

    const p0 = new THREE.Vector3();
    const p1 = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const side = new THREE.Vector3();
    const binorm = new THREE.Vector3();

    const evalPoint = (u: number, out: THREE.Vector3) => {
      const a = u * Math.PI * 2;
      // 1) Hero/Wave acoustic ribbon
      const wx = (u - 0.5) * 5.6;
      const wy =
        Math.sin(a * 1.5 + t * 1.2 + config.phase) * config.amp +
        Math.cos(a * 3 - t * 0.7 + index) * 0.16;
      const wz = Math.cos(a * 1.5 + t * 0.8 + config.phase) * 0.75;

      // 2) Chapter 0: tight knotted hesitation coil
      const kx = Math.sin(a * 2 + t * 0.6 + config.phase) * (0.95 + index * 0.18);
      const ky = Math.cos(a * 3 + t * 0.9 + index) * 0.75;
      const kz = Math.sin(a * 3 + config.phase) * 0.75;

      // 3) Chapter 1-2: architectural amphitheater arches
      const archSpan = activeChapter === 2 ? 2.4 : 1.95;
      const ax = Math.cos(a + t * 0.35 + config.phase * 0.5) * archSpan;
      const ay = Math.sin(a * 2 + t * 0.7 + index) * 0.9;
      const az = Math.sin(a + t * 0.35 + config.phase * 0.5) * (archSpan * 0.62);

      // 4) Chapter 3: locked balanced crest ring
      const rr = 1.7 + index * 0.28;
      const rx = Math.cos(a + t * 0.4) * rr;
      const ry = Math.sin(a + t * 0.4) * rr;
      const rz = (index - 1) * 0.22 + Math.sin(a * 2 + t) * 0.08;

      const totalW = Math.max(0.001, wave + knot + arch + ring);
      out.set(
        (wx * wave + kx * knot + ax * arch + rx * ring) / totalW,
        (wy * wave + ky * knot + ay * arch + ry * ring) / totalW,
        (wz * wave + kz * knot + az * arch + rz * ring) / totalW
      );
    };

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      evalPoint(u, p0);
      evalPoint(Math.min(1, u + 0.005), p1);
      tangent.subVectors(p1, p0).normalize();
      if (tangent.lengthSq() < 0.0001) tangent.set(1, 0, 0);

      side.crossVectors(tangent, up).normalize();
      if (side.lengthSq() < 0.0001) side.set(0, 0, 1);
      binorm.crossVectors(side, tangent).normalize();

      for (let j = 0; j <= radialSegs; j++) {
        const theta = (j / radialSegs) * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);

        const nx = side.x * cos + binorm.x * sin;
        const ny = side.y * cos + binorm.y * sin;
        const nz = side.z * cos + binorm.z * sin;

        const idx = (i * baseParams.vertsPerRing + j) * 3;
        arr[idx] = p0.x + side.x * cos * tubeW + binorm.x * sin * tubeH;
        arr[idx + 1] = p0.y + side.y * cos * tubeW + binorm.y * sin * tubeH;
        arr[idx + 2] = p0.z + side.z * cos * tubeW + binorm.z * sin * tubeH;

        nArr[idx] = nx;
        nArr[idx + 1] = ny;
        nArr[idx + 2] = nz;
      }
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshPhysicalMaterial
        color={config.color}
        emissive={config.emissive}
        emissiveIntensity={0.14}
        metalness={0.22}
        roughness={0.16}
        clearcoat={0.9}
        clearcoatRoughness={0.12}
        transparent
        opacity={0.92}
      />
    </mesh>
  );
}

function AcousticAmphitheater({ activeChapter = -1 }: { activeChapter: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const arc1Ref = useRef<THREE.Mesh>(null);
  const arc2Ref = useRef<THREE.Mesh>(null);
  const arc3Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      const pointerX = state.pointer.x * 0.22;
      const pointerY = state.pointer.y * 0.14;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointerX + Math.sin(t * 0.25) * 0.12,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        pointerY + 0.08,
        0.05
      );
    }

    if (arc1Ref.current) arc1Ref.current.rotation.z = t * 0.14;
    if (arc2Ref.current) arc2Ref.current.rotation.z = -t * 0.11;
    if (arc3Ref.current) arc3Ref.current.rotation.y = t * 0.18;

    const camZ = activeChapter >= 0 ? 6.6 : 7.2;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, camZ, 0.04);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={1.3} />
      <directionalLight position={[5, 6, 5]} intensity={2.2} color="#FFF8F0" />
      <pointLight position={[-4, -2, 4]} intensity={1.4} color="#D95D39" />
      <pointLight position={[4, 3, -2]} intensity={1.2} color="#D4A359" />

      <group ref={groupRef}>
        <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.18}>
          {RIBBON_CONFIG.map((cfg, idx) => (
            <DynamicRibbon
              key={cfg.color}
              config={cfg}
              index={idx}
              activeChapter={activeChapter}
            />
          ))}

          {/* Architectural Amphitheater Brass & Glass Arcs */}
          <mesh ref={arc1Ref} rotation={[1.22, 0.2, 0]}>
            <torusGeometry args={[2.55, 0.018, 16, 120, Math.PI * 1.45]} />
            <meshStandardMaterial color="#B7791F" metalness={0.78} roughness={0.18} />
          </mesh>

          <mesh ref={arc2Ref} rotation={[0.55, -0.45, 0.8]}>
            <torusGeometry args={[2.9, 0.014, 16, 120, Math.PI * 1.3]} />
            <meshStandardMaterial color="#78716C" metalness={0.65} roughness={0.24} transparent opacity={0.65} />
          </mesh>

          <mesh ref={arc3Ref} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.15, 0.012, 16, 90]} />
            <meshStandardMaterial color="#D95D39" metalness={0.55} roughness={0.2} transparent opacity={0.5} />
          </mesh>
        </Float>
      </group>
    </>
  );
}

export function HeroNexusScene({ activeChapter = -1, className = "" }: NexusSceneProps) {
  const { motionMode } = useExperience();
  const [webglReady, setWebglReady] = useState(true);
  const [dpr, setDpr] = useState(1.5);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }
  }, []);

  if (motionMode === "lite" || !webglReady) {
    return (
      <div
        aria-hidden="true"
        className={`relative flex items-center justify-center overflow-hidden ${className}`}
      >
        <svg viewBox="0 0 360 240" className="h-60 w-80 opacity-90">
          <path
            d="M20 120 C 90 40, 150 200, 220 110 C 270 50, 310 150, 345 105"
            fill="none"
            stroke="#D95D39"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M20 135 C 95 190, 175 45, 245 130 C 295 180, 320 95, 345 125"
            fill="none"
            stroke="#B7791F"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M20 110 C 110 85, 165 155, 250 95 C 295 65, 320 125, 345 115"
            fill="none"
            stroke="#2F7D63"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div aria-hidden="true" className={`relative w-full h-full ${className}`}>
      <Canvas
        dpr={[1, dpr]}
        camera={{ position: [0, 0.2, 7.2], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} />
        <AcousticAmphitheater activeChapter={activeChapter} />
      </Canvas>
    </div>
  );
}

"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useExperience } from "@/components/providers/ExperienceProvider";

interface SpeakerRingProps {
  level: number; // 0..1 live audio amplitude
  active: boolean;
  progress?: number; // 0..1 timer progress
}

function LiquidVocalResonator({ level, active, progress = 0 }: SpeakerRingProps) {
  const membraneRef = useRef<THREE.Mesh>(null);
  const caliper1Ref = useRef<THREE.Mesh>(null);
  const caliper2Ref = useRef<THREE.Mesh>(null);
  const caliper3Ref = useRef<THREE.Mesh>(null);
  const smoothLevel = useRef(0.08);

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.05, 4);
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const base = new Float32Array(pos.array.length);
    base.set(pos.array as Float32Array);
    return { geometry: geo, basePositions: base };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const targetLevel = active ? Math.max(0.14, level) : 0.05;
    smoothLevel.current = THREE.MathUtils.lerp(smoothLevel.current, targetLevel, Math.min(1, delta * 10));

    // Deform liquid-glass membrane along vertex normals using smooth harmonic ripples
    const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const amp = smoothLevel.current;

    for (let i = 0; i < arr.length; i += 3) {
      const bx = basePositions[i];
      const by = basePositions[i + 1];
      const bz = basePositions[i + 2];

      const ripple =
        Math.sin(bx * 3.4 + t * (active ? 6.5 : 2.1)) *
          Math.cos(by * 3.1 - t * (active ? 5.2 : 1.7)) *
          0.26 *
          amp +
        Math.sin(bz * 4.2 + t * 4.0) * 0.14 * amp;

      const scale = 1 + ripple;
      arr[i] = bx * scale;
      arr[i + 1] = by * scale;
      arr[i + 2] = bz * scale;
    }
    posAttr.needsUpdate = true;
    geometry.computeVertexNormals();

    if (membraneRef.current) {
      membraneRef.current.rotation.y = t * (active ? 0.35 : 0.14);
      membraneRef.current.rotation.x = Math.sin(t * 0.4) * 0.12;
    }
    if (caliper1Ref.current) {
      caliper1Ref.current.rotation.z = t * 0.25;
      caliper1Ref.current.rotation.x = 0.65 + amp * 0.35;
    }
    if (caliper2Ref.current) {
      caliper2Ref.current.rotation.z = -t * 0.18;
      caliper2Ref.current.rotation.y = -0.55 - amp * 0.25;
    }
    if (caliper3Ref.current) {
      caliper3Ref.current.rotation.z = -progress * Math.PI * 2;
    }
  });

  const arcLen = Math.max(0.08, (1 - progress) * Math.PI * 2);

  return (
    <>
      <ambientLight intensity={1.25} />
      <directionalLight position={[4, 5, 5]} intensity={2.2} color="#FFF8F0" />
      <pointLight position={[-3, -2, 3]} intensity={1.4} color="#D95D39" />
      <pointLight position={[3, 2, 2]} intensity={1.1} color="#B7791F" />

      {/* Liquid-Glass Acoustic Membrane */}
      <mesh ref={membraneRef} geometry={geometry}>
        <meshPhysicalMaterial
          color={active ? "#D95D39" : "#C87A5B"}
          emissive={active ? "#D95D39" : "#B7791F"}
          emissiveIntensity={active ? 0.24 : 0.1}
          metalness={0.28}
          roughness={0.14}
          clearcoat={0.95}
          clearcoatRoughness={0.08}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Precision Brass Caliper Rings */}
      <mesh ref={caliper1Ref}>
        <torusGeometry args={[1.55, 0.022, 16, 96]} />
        <meshStandardMaterial color="#B7791F" metalness={0.82} roughness={0.18} />
      </mesh>

      <mesh ref={caliper2Ref}>
        <torusGeometry args={[1.82, 0.016, 16, 96]} />
        <meshStandardMaterial color="#57534E" metalness={0.7} roughness={0.22} />
      </mesh>

      {/* 30s Studio Timer Sweep Ring */}
      <mesh ref={caliper3Ref}>
        <torusGeometry args={[2.08, 0.028, 16, 100, arcLen]} />
        <meshStandardMaterial
          color={active ? "#D95D39" : "#2F7D63"}
          emissive={active ? "#D95D39" : "#2F7D63"}
          emissiveIntensity={0.25}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>
    </>
  );
}

export function SpeakerRingScene({ level, active, progress = 0 }: SpeakerRingProps) {
  const { motionMode } = useExperience();

  if (motionMode === "lite") {
    return (
      <div className="flex items-center justify-center h-64">
        <div
          className="h-44 w-44 rounded-full border-4 border-[#d95d39]/55 flex items-center justify-center transition-transform duration-150"
          style={{ transform: `scale(${1 + (active ? level * 0.22 : 0)})` }}
        >
          <div className="h-28 w-28 rounded-full bg-[#d95d39]/12 border border-[#d95d39]/35" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-64 sm:h-72 w-full">
      <Canvas camera={{ position: [0, 0, 5.75], fov: 40 }} gl={{ alpha: true, antialias: true }}>
        <LiquidVocalResonator level={level} active={active} progress={progress} />
      </Canvas>
    </div>
  );
}

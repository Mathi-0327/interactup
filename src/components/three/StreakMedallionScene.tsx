"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { useExperience } from "@/components/providers/ExperienceProvider";

const TIER_STYLES = [
  { color: "#B87333", rim: "#8C5423", metalness: 0.55, roughness: 0.42, facets: 0 }, // Bronze II
  { color: "#CD7F32", rim: "#A66220", metalness: 0.65, roughness: 0.34, facets: 1 }, // Bronze I
  { color: "#94A3B8", rim: "#64748B", metalness: 0.78, roughness: 0.24, facets: 1 }, // Silver II
  { color: "#CBD5E1", rim: "#94A3B8", metalness: 0.85, roughness: 0.18, facets: 2 }, // Silver I
  { color: "#D95D39", rim: "#B7791F", metalness: 0.72, roughness: 0.18, facets: 2 }, // Gold II
  { color: "#D4A359", rim: "#D95D39", metalness: 0.9, roughness: 0.14, facets: 3 }, // Gold I Max
];

function MedallionMesh({ tierIndex }: { tierIndex: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const style = TIER_STYLES[Math.min(TIER_STYLES.length - 1, Math.max(0, tierIndex))];

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.55 + Math.sin(t * 0.7) * 0.25,
        0.06
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.35 + 0.1,
        0.06
      );
    }
  });

  return (
    <>
      <ambientLight intensity={1.3} />
      <directionalLight position={[4, 5, 5]} intensity={2.3} color="#FFF8F0" />
      <pointLight position={[-3, -2, 3]} intensity={1.2} color={style.color} />

      <Float speed={1.4} rotationIntensity={0.1} floatIntensity={0.2}>
        <group ref={groupRef}>
          {/* Sculpted Outer Coin Disc */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.25, 1.25, 0.16, 48]} />
            <meshStandardMaterial
              color={style.color}
              metalness={style.metalness}
              roughness={style.roughness}
            />
          </mesh>

          {/* Raised Bezel Ring */}
          <mesh>
            <torusGeometry args={[1.32, 0.06, 18, 64]} />
            <meshStandardMaterial color={style.rim} metalness={0.85} roughness={0.18} />
          </mesh>

          {/* Evolving Center Crest */}
          <mesh position={[0, 0, 0.12]}>
            {style.facets === 0 && <octahedronGeometry args={[0.45, 0]} />}
            {style.facets === 1 && <dodecahedronGeometry args={[0.48, 0]} />}
            {style.facets === 2 && <icosahedronGeometry args={[0.5, 0]} />}
            {style.facets >= 3 && <torusKnotGeometry args={[0.36, 0.11, 80, 14]} />}
            <meshPhysicalMaterial
              color={tierIndex >= 4 ? "#D95D39" : "#FFF8F0"}
              emissive={style.color}
              emissiveIntensity={tierIndex >= 4 ? 0.35 : 0.12}
              metalness={0.45}
              roughness={0.15}
              clearcoat={0.95}
            />
          </mesh>

          {/* Outer Sovereign Crown Halo on Silver I+ */}
          {tierIndex >= 3 && (
            <mesh rotation={[0.4, 0.3, 0]}>
              <torusGeometry args={[1.65, 0.02, 16, 72]} />
              <meshStandardMaterial color="#B7791F" metalness={0.85} roughness={0.16} />
            </mesh>
          )}
        </group>
      </Float>
    </>
  );
}

export function StreakMedallionScene({
  tierIndex,
  compact = false,
}: {
  tierIndex: number;
  compact?: boolean;
}) {
  const { motionMode } = useExperience();

  if (motionMode === "lite") {
    return (
      <div
        className={`${
          compact ? "h-28" : "h-52"
        } w-full rounded-2xl bg-[var(--surface-subtle)] border border-[var(--glass-border)] flex items-center justify-center font-mono-data text-xs text-[var(--accent-gold)]`}
      >
        NEXUS MEDALLION · TIER {tierIndex + 1}
      </div>
    );
  }

  return (
    <div aria-hidden="true" className={`${compact ? "h-36" : "h-56 sm:h-64"} w-full`}>
      <Canvas camera={{ position: [0, 0, 4.4], fov: 38 }} gl={{ alpha: true, antialias: true }}>
        <MedallionMesh tierIndex={tierIndex} />
      </Canvas>
    </div>
  );
}

"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { useExperience } from "@/components/providers/ExperienceProvider";
import type { InitiativeItem } from "@/lib/data";

const LAYERS: {
  category: InitiativeItem["category"];
  color: string;
  baseY: number;
}[] = [
  { category: "Soft Skills & Stage", color: "#D95D39", baseY: 0.9 },
  { category: "Hard Skills & Careers", color: "#B7791F", baseY: 0.3 },
  { category: "Execution & Startups", color: "#C84B29", baseY: -0.3 },
  { category: "Wellness & Global", color: "#2F7D63", baseY: -0.9 },
];

function ExplodedGlassTotem({ category }: { category: InitiativeItem["category"] }) {
  const rootRef = useRef<THREE.Group>(null);
  const slabRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(1, delta * 6);

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        0.38 + state.pointer.x * 0.35 + Math.sin(t * 0.45) * 0.12,
        0.06
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        0.22 - state.pointer.y * 0.2,
        0.06
      );
    }

    LAYERS.forEach((layer, idx) => {
      const grp = slabRefs.current[idx];
      if (!grp) return;
      const isSelected = layer.category === category;
      const targetZ = isSelected ? 0.72 : -0.15;
      const targetScale = isSelected ? 1.08 : 0.92;
      const targetY = layer.baseY + (isSelected ? 0.08 : 0);

      grp.position.z = THREE.MathUtils.lerp(grp.position.z, targetZ, dt);
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, dt);
      const s = THREE.MathUtils.lerp(grp.scale.x, targetScale, dt);
      grp.scale.setScalar(s);
    });
  });

  return (
    <>
      <ambientLight intensity={1.3} />
      <directionalLight position={[4, 6, 5]} intensity={2.1} color="#FFF8F0" />
      <pointLight position={[-3, 1, 4]} intensity={1.3} color="#D95D39" />

      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.16}>
        <group ref={rootRef}>
          {/* Central Architectural Brass Spine */}
          <mesh>
            <cylinderGeometry args={[0.045, 0.045, 2.55, 20]} />
            <meshStandardMaterial color="#B7791F" metalness={0.85} roughness={0.18} />
          </mesh>

          {LAYERS.map((layer, idx) => {
            const active = layer.category === category;
            return (
              <group
                key={layer.category}
                ref={(el) => {
                  slabRefs.current[idx] = el;
                }}
                position={[0, layer.baseY, 0]}
              >
                {/* Frosted Architectural Glass Slab */}
                <mesh>
                  <boxGeometry args={[2.1, 0.24, 1.35]} />
                  <meshPhysicalMaterial
                    color={active ? "#FFFFFF" : "#F2ECE4"}
                    roughness={0.12}
                    metalness={0.05}
                    clearcoat={0.95}
                    transparent
                    opacity={active ? 0.88 : 0.45}
                  />
                </mesh>

                {/* Metallic Accent Rim */}
                <mesh position={[0, 0, 0.69]}>
                  <boxGeometry args={[2.12, 0.04, 0.03]} />
                  <meshStandardMaterial
                    color={layer.color}
                    emissive={layer.color}
                    emissiveIntensity={active ? 0.45 : 0.1}
                    metalness={0.6}
                    roughness={0.2}
                  />
                </mesh>

                {/* Embedded Geometric Core on Active Slab */}
                <mesh position={[0.7, 0.2, 0.28]} rotation={[0.4, 0.6, 0]}>
                  <octahedronGeometry args={[active ? 0.18 : 0.1, 0]} />
                  <meshStandardMaterial
                    color={layer.color}
                    emissive={layer.color}
                    emissiveIntensity={active ? 0.4 : 0.05}
                    metalness={0.45}
                    roughness={0.2}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      </Float>
    </>
  );
}

export function ProgramArtifactScene({ category }: { category: InitiativeItem["category"] }) {
  const { motionMode } = useExperience();

  if (motionMode === "lite") {
    return (
      <div className="h-48 w-full flex items-center justify-center rounded-2xl bg-[var(--surface-subtle)] border border-[var(--glass-border)]">
        <div className="h-24 w-24 rounded-2xl border-2 border-[var(--accent-primary)] flex items-center justify-center font-mono-data text-xs text-[var(--accent-primary)]">
          TOTEM · LITE
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="h-52 sm:h-60 w-full rounded-2xl overflow-hidden bg-[var(--surface-subtle)] border border-[var(--glass-border)]"
    >
      <Canvas camera={{ position: [0, 0.25, 4.9], fov: 36 }} gl={{ alpha: true, antialias: true }}>
        <ExplodedGlassTotem category={category} />
      </Canvas>
    </div>
  );
}

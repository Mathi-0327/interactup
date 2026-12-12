"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { COMMITTEE_MEMBERS } from "@/lib/data";
import { useExperience } from "@/components/providers/ExperienceProvider";

interface OrbitalProps {
  selectedName: string;
  onSelect: (name: string) => void;
}

function OrbitSystem({ selectedName, onSelect }: OrbitalProps) {
  const groupRef = useRef<THREE.Group>(null);

  const positioned = useMemo(() => {
    const ringCounts = [0, 0, 0];
    const totals = [0, 0, 0];
    COMMITTEE_MEMBERS.forEach((m) => {
      totals[m.ring - 1] += 1;
    });

    return COMMITTEE_MEMBERS.map((member) => {
      const idx = ringCounts[member.ring - 1]++;
      const total = totals[member.ring - 1];
      const radius = member.ring === 1 ? 1.35 : member.ring === 2 ? 2.4 : 3.35;
      const phaseOffset = member.ring === 1 ? 0.3 : member.ring === 2 ? 0.9 : 1.55;
      const angle = (idx / total) * Math.PI * 2 + phaseOffset;
      const y = (member.ring - 2) * 0.55;
      return {
        ...member,
        pos: [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as [number, number, number],
      };
    });
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.14;
    }
  });

  return (
    <>
      <ambientLight intensity={1.1} />
      <pointLight position={[4, 5, 4]} intensity={1.8} color="#FFF8F0" />
      <pointLight position={[-4, -3, 2]} intensity={1.4} color="#D95D39" />

      <group ref={groupRef}>
        <mesh>
          <icosahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial
            color="#D95D39"
            emissive="#D95D39"
            emissiveIntensity={0.28}
            metalness={0.5}
            roughness={0.2}
          />
        </mesh>

        {[1.35, 2.4, 3.35].map((r, idx) => (
          <mesh key={r} rotation={[Math.PI / 2 + (idx - 1) * 0.08, 0, 0]}>
            <torusGeometry args={[r, 0.014, 12, 100]} />
            <meshBasicMaterial color="#B8875A" transparent opacity={0.36} />
          </mesh>
        ))}

        {positioned.map((m) => {
          const isSelected = m.name === selectedName;
          const color =
            m.ring === 1 ? "#D95D39" : m.ring === 2 ? "#2F7D63" : "#B7791F";
          return (
            <group key={m.name} position={m.pos}>
              <mesh
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(m.name);
                }}
              >
                <sphereGeometry args={[isSelected ? 0.22 : 0.15, 24, 24]} />
                <meshStandardMaterial
                  color={color}
                  emissive={color}
                  emissiveIntensity={isSelected ? 0.55 : 0.2}
                  metalness={0.35}
                  roughness={0.22}
                />
              </mesh>
              <Html distanceFactor={8} center style={{ pointerEvents: "none" }}>
                <div
                  className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-md border transition shadow-sm ${
                    isSelected
                      ? "bg-[#D95D39] text-white border-[#D95D39]"
                      : "bg-white/85 text-[#1C1917] border-[#1C1917]/15"
                  }`}
                >
                  {m.name.split(" ")[0]}
                </div>
              </Html>
            </group>
          );
        })}
      </group>
    </>
  );
}

export function OrbitalCommitteeScene({ selectedName, onSelect }: OrbitalProps) {
  const { motionMode } = useExperience();

  if (motionMode === "lite") {
    return (
      <div className="glass-panel rounded-2xl p-6 text-center text-sm text-[var(--text-secondary)]">
        2D Lite Mode active — browse the interactive National Core Committee directory below.
      </div>
    );
  }

  return (
    <div className="h-[380px] sm:h-[440px] w-full rounded-2xl overflow-hidden glass-panel">
      <Canvas camera={{ position: [0, 2.8, 6.9], fov: 42 }} gl={{ alpha: true, antialias: true }}>
        <OrbitSystem selectedName={selectedName} onSelect={onSelect} />
      </Canvas>
    </div>
  );
}

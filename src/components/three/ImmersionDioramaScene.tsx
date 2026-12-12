"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useExperience } from "@/components/providers/ExperienceProvider";

const DAY_ANGLES: Record<string, number> = {
  day1: 0.2,
  day2: 1.65,
  day3: 3.1,
  extendable: 4.65,
};

function DelhiArchitecturalTable({ activeDay }: { activeDay: string }) {
  const tableRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const targetRot = DAY_ANGLES[activeDay] ?? 0.2;
    if (tableRef.current) {
      tableRef.current.rotation.y = THREE.MathUtils.lerp(
        tableRef.current.rotation.y,
        targetRot + state.pointer.x * 0.25,
        Math.min(1, delta * 3.5)
      );
    }
    if (beaconRef.current) {
      beaconRef.current.position.y = 1.15 + Math.sin(t * 2.4) * 0.08;
      beaconRef.current.rotation.y = t * 1.2;
    }
  });

  const pinPos: [number, number, number] =
    activeDay === "day1"
      ? [0.95, 1.15, 0.35]
      : activeDay === "day2"
      ? [-0.9, 1.15, 0.45]
      : activeDay === "day3"
      ? [-0.45, 1.15, -0.95]
      : [0.55, 1.15, -0.8];

  return (
    <>
      <ambientLight intensity={1.3} />
      <directionalLight position={[5, 7, 5]} intensity={2.1} color="#FFF8F0" />
      <pointLight position={[-4, 3, 2]} intensity={1.1} color="#D95D39" />

      <group ref={tableRef} position={[0, -0.35, 0]}>
        {/* Architectural Alabaster Contour Plinth */}
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[2.15, 2.28, 0.16, 48]} />
          <meshStandardMaterial color="#EFEAE1" metalness={0.08} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.82, 0.018, 12, 72]} />
          <meshStandardMaterial color="#B7791F" metalness={0.75} roughness={0.22} />
        </mesh>

        {/* India Gate Arch (Day 1) */}
        <group position={[0.95, 0, 0.35]}>
          <mesh position={[-0.22, 0.36, 0]}>
            <boxGeometry args={[0.14, 0.72, 0.18]} />
            <meshStandardMaterial color={activeDay === "day1" ? "#D95D39" : "#D6CEC2"} roughness={0.35} />
          </mesh>
          <mesh position={[0.22, 0.36, 0]}>
            <boxGeometry args={[0.14, 0.72, 0.18]} />
            <meshStandardMaterial color={activeDay === "day1" ? "#D95D39" : "#D6CEC2"} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.74, 0]}>
            <boxGeometry args={[0.66, 0.14, 0.22]} />
            <meshStandardMaterial color="#B7791F" metalness={0.5} roughness={0.25} />
          </mesh>
        </group>

        {/* Connaught Place Market Colonnade Ring (Day 2) */}
        <group position={[-0.9, 0, 0.45]}>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.52, 0.56, 0.32, 24, 1, true]} />
            <meshStandardMaterial
              color={activeDay === "day2" ? "#D95D39" : "#D6CEC2"}
              side={THREE.DoubleSide}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.52, 0.04, 12, 32]} />
            <meshStandardMaterial color="#B7791F" metalness={0.6} roughness={0.25} />
          </mesh>
        </group>

        {/* Qutub Spire (Day 3) */}
        <group position={[-0.45, 0, -0.95]}>
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.09, 0.22, 1.04, 16]} />
            <meshStandardMaterial color={activeDay === "day3" ? "#D95D39" : "#C9BFB2"} roughness={0.35} />
          </mesh>
        </group>

        {/* Lotus Crown / Corporate Innovation Hub (Extendable) */}
        <group position={[0.55, 0, -0.8]}>
          {[0, 1, 2, 3, 4].map((p) => {
            const ang = (p / 5) * Math.PI * 2;
            return (
              <mesh
                key={p}
                position={[Math.cos(ang) * 0.22, 0.26, Math.sin(ang) * 0.22]}
                rotation={[0.35 * Math.sin(ang), 0, -0.35 * Math.cos(ang)]}
              >
                <coneGeometry args={[0.16, 0.52, 4]} />
                <meshStandardMaterial
                  color={activeDay === "extendable" ? "#2F7D63" : "#EAE4DA"}
                  roughness={0.25}
                />
              </mesh>
            );
          })}
        </group>

        {/* Active Day Brass Beacon */}
        <mesh ref={beaconRef} position={pinPos}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color="#D95D39"
            emissive="#D95D39"
            emissiveIntensity={0.45}
            metalness={0.6}
            roughness={0.18}
          />
        </mesh>
      </group>
    </>
  );
}

export function ImmersionDioramaScene({ activeDay }: { activeDay: string }) {
  const { motionMode } = useExperience();

  if (motionMode === "lite") {
    return (
      <div className="h-44 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--glass-border)] flex items-center justify-center text-xs font-mono-data text-[var(--accent-primary)]">
        NEW DELHI ARCHITECTURAL DIORAMA · {activeDay.toUpperCase()}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="h-56 sm:h-64 w-full rounded-2xl overflow-hidden bg-[var(--surface-subtle)] border border-[var(--glass-border)]"
    >
      <Canvas camera={{ position: [0, 2.35, 4.4], fov: 38 }} gl={{ alpha: true, antialias: true }}>
        <DelhiArchitecturalTable activeDay={activeDay} />
      </Canvas>
    </div>
  );
}

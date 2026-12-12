"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { useExperience } from "@/components/providers/ExperienceProvider";

const ROUTE_CAMERA_TARGETS: Record<
  string,
  { pos: [number, number, number]; look: [number, number, number]; twist: number }
> = {
  "/": { pos: [0, 0.6, 11.5], look: [0, 0, -2], twist: 0 },
  "/programs": { pos: [4.2, 2.4, 9.5], look: [0, 0.8, -3], twist: 0.45 },
  "/events": { pos: [-4.5, 1.8, 10.2], look: [0.5, 0.2, -2.5], twist: -0.4 },
  "/immersion": { pos: [2.2, 4.2, 8.8], look: [0, -0.5, -4], twist: 0.8 },
  "/speaker-studio": { pos: [0, -0.4, 8.2], look: [0, 0.4, -5], twist: 1.2 },
  "/matchmaker": { pos: [-3.2, 3.0, 9.8], look: [0, 0, -2], twist: -0.75 },
  "/streak": { pos: [3.6, -1.2, 9.0], look: [0, 0.4, -2], twist: 0.95 },
  "/committee": { pos: [0, 4.6, 10.5], look: [0, 0, -3], twist: 1.5 },
  "/colleges": { pos: [-2.8, 1.2, 11.0], look: [0, 0.5, -3], twist: -0.25 },
  "/partners": { pos: [3.0, 1.0, 10.6], look: [0, 0.3, -3], twist: 0.3 },
};

function WorldRibbons({ scrollRef }: { scrollRef: React.MutableRefObject<number> }) {
  const specs = useMemo(
    () => [
      { color: "#D95D39", amp: 1.4, zOff: -4.5, yOff: 0.6, speed: 0.55, phase: 0 },
      { color: "#B7791F", amp: 1.1, zOff: -7.5, yOff: -0.8, speed: 0.42, phase: 2.1 },
      { color: "#2F7D63", amp: 1.65, zOff: -10.5, yOff: 1.4, speed: 0.36, phase: 4.2 },
    ],
    []
  );

  return (
    <>
      {specs.map((s, idx) => (
        <SweepingRibbon key={s.color} spec={s} idx={idx} scrollRef={scrollRef} />
      ))}
    </>
  );
}

function SweepingRibbon({
  spec,
  idx,
  scrollRef,
}: {
  spec: { color: string; amp: number; zOff: number; yOff: number; speed: number; phase: number };
  idx: number;
  scrollRef: React.MutableRefObject<number>;
}) {
  const segs = 68;
  const radSegs = 8;
  const vertsPerRing = radSegs + 1;

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const total = (segs + 1) * vertsPerRing;
    const positions = new Float32Array(total * 3);
    const normals = new Float32Array(total * 3);
    const indices: number[] = [];
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < radSegs; j++) {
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
    return geo;
  }, [vertsPerRing]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const sc = scrollRef.current;
    const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const normAttr = geometry.getAttribute("normal") as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const nArr = normAttr.array as Float32Array;

    const p0 = new THREE.Vector3();
    const p1 = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const side = new THREE.Vector3();
    const binorm = new THREE.Vector3();

    const evalPt = (u: number, out: THREE.Vector3) => {
      const a = u * Math.PI * 2;
      const x = (u - 0.5) * 26;
      const y =
        spec.yOff +
        Math.sin(a * 1.4 + t * spec.speed + spec.phase + sc * 2.5) * spec.amp +
        Math.cos(a * 2.5 - t * 0.35 + idx) * 0.45;
      const z = spec.zOff + Math.cos(a * 1.2 + t * 0.3 + spec.phase) * 2.2;
      out.set(x, y, z);
    };

    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      evalPt(u, p0);
      evalPt(Math.min(1, u + 0.006), p1);
      tangent.subVectors(p1, p0).normalize();
      if (tangent.lengthSq() < 0.0001) tangent.set(1, 0, 0);
      side.crossVectors(tangent, up).normalize();
      if (side.lengthSq() < 0.0001) side.set(0, 0, 1);
      binorm.crossVectors(side, tangent).normalize();

      for (let j = 0; j <= radSegs; j++) {
        const th = (j / radSegs) * Math.PI * 2;
        const c = Math.cos(th);
        const s = Math.sin(th);
        const ptr = (i * vertsPerRing + j) * 3;
        arr[ptr] = p0.x + side.x * c * 0.14 + binorm.x * s * 0.035;
        arr[ptr + 1] = p0.y + side.y * c * 0.14 + binorm.y * s * 0.035;
        arr[ptr + 2] = p0.z + side.z * c * 0.14 + binorm.z * s * 0.035;
        nArr[ptr] = side.x * c + binorm.x * s;
        nArr[ptr + 1] = side.y * c + binorm.y * s;
        nArr[ptr + 2] = side.z * c + binorm.z * s;
      }
    }
    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
  });

  return (
    <mesh geometry={geometry}>
      <meshPhysicalMaterial
        color={spec.color}
        roughness={0.22}
        metalness={0.18}
        clearcoat={0.8}
        transparent
        opacity={0.34}
      />
    </mesh>
  );
}

function ArchitecturalWorld({
  pathname,
  theme,
  scrollRef,
}: {
  pathname: string;
  theme: "light" | "dark";
  scrollRef: React.MutableRefObject<number>;
}) {
  const monolithGroupRef = useRef<THREE.Group>(null);
  const ringsGroupRef = useRef<THREE.Group>(null);
  const lookVec = useMemo(() => new THREE.Vector3(0, 0, -2), []);

  const monoliths = useMemo(
    () => [
      { pos: [-7.5, 2.2, -8] as [number, number, number], size: [1.4, 4.6, 0.35] as [number, number, number], rot: [0.1, 0.4, 0.05] as [number, number, number] },
      { pos: [7.8, -1.6, -9] as [number, number, number], size: [1.8, 5.2, 0.4] as [number, number, number], rot: [-0.08, -0.45, 0] as [number, number, number] },
      { pos: [-5.2, -3.4, -12] as [number, number, number], size: [2.2, 3.8, 0.35] as [number, number, number], rot: [0.12, 0.25, -0.06] as [number, number, number] },
      { pos: [5.6, 3.6, -13] as [number, number, number], size: [1.6, 4.8, 0.35] as [number, number, number], rot: [0.06, -0.3, 0.08] as [number, number, number] },
      { pos: [0.4, -4.2, -14] as [number, number, number], size: [4.2, 1.2, 0.4] as [number, number, number], rot: [0.22, 0.1, 0] as [number, number, number] },
    ],
    []
  );

  const routeKey =
    Object.keys(ROUTE_CAMERA_TARGETS).find((k) =>
      k === "/" ? pathname === "/" : pathname.startsWith(k)
    ) ?? "/";
  const target = ROUTE_CAMERA_TARGETS[routeKey];

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const sc = scrollRef.current;
    const vel = typeof window !== "undefined" ? window.__iuScrollVelocity ?? 0 : 0;
    const dt = Math.min(1, delta * 2.5);

    // Smooth cinematic camera flight driven by route + scroll + scroll velocity + mouse parallax
    const goalX = target.pos[0] + Math.sin(sc * Math.PI * 1.5) * 2.2 + state.pointer.x * 0.85;
    const goalY = target.pos[1] - sc * 3.2 - vel * 0.35 + state.pointer.y * 0.55;
    const goalZ = target.pos[2] - sc * 3.8 + Math.abs(vel) * 0.45;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, goalX, dt);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, goalY, dt);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, goalZ, dt);

    lookVec.set(
      THREE.MathUtils.lerp(lookVec.x, target.look[0], dt),
      THREE.MathUtils.lerp(lookVec.y, target.look[1] - sc * 1.4, dt),
      THREE.MathUtils.lerp(lookVec.z, target.look[2] - sc * 2.0, dt)
    );
    state.camera.lookAt(lookVec);

    if (ringsGroupRef.current) {
      ringsGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        ringsGroupRef.current.rotation.z,
        target.twist + sc * 0.7 + t * 0.04,
        dt
      );
      ringsGroupRef.current.rotation.x = Math.sin(t * 0.15) * 0.1 + 0.35;
    }

    if (monolithGroupRef.current) {
      monolithGroupRef.current.rotation.y = Math.sin(t * 0.12) * 0.06 + sc * 0.25;
    }
  });

  const fogColor = theme === "light" ? "#FAF8F4" : "#141210";

  return (
    <>
      <fog attach="fog" args={[fogColor, 9, 28]} />
      <ambientLight intensity={theme === "light" ? 1.35 : 0.75} />
      <directionalLight position={[8, 10, 6]} intensity={1.9} color="#FFF6EC" />
      <pointLight position={[-6, -4, 4]} intensity={1.1} color="#D95D39" />
      <pointLight position={[6, 4, -5]} intensity={1.0} color="#D4A359" />

      <WorldRibbons scrollRef={scrollRef} />

      {/* Giant Architectural Amphitheater Rings */}
      <group ref={ringsGroupRef} position={[0, 0, -6.5]}>
        <mesh>
          <torusGeometry args={[6.4, 0.032, 16, 120]} />
          <meshStandardMaterial color="#B7791F" metalness={0.75} roughness={0.22} transparent opacity={0.36} />
        </mesh>
        <mesh rotation={[0.45, 0.3, 0]}>
          <torusGeometry args={[8.2, 0.024, 16, 120]} />
          <meshStandardMaterial color="#D95D39" metalness={0.6} roughness={0.25} transparent opacity={0.26} />
        </mesh>
        <mesh rotation={[-0.4, 0.5, 0]}>
          <torusGeometry args={[9.8, 0.02, 16, 120]} />
          <meshStandardMaterial color="#2F7D63" metalness={0.6} roughness={0.25} transparent opacity={0.22} />
        </mesh>
      </group>

      {/* Floating Frosted Glass Architectural Monoliths */}
      <group ref={monolithGroupRef}>
        {monoliths.map((m, i) => (
          <mesh key={i} position={m.pos} rotation={m.rot}>
            <boxGeometry args={m.size} />
            <meshPhysicalMaterial
              color={theme === "light" ? "#FFFFFF" : "#292524"}
              roughness={0.14}
              metalness={0.08}
              clearcoat={0.9}
              transparent
              opacity={theme === "light" ? 0.42 : 0.28}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

export function GlobalCinematicWorld() {
  const pathname = usePathname();
  const { motionMode, theme } = useExperience();
  const [webglReady, setWebglReady] = useState(true);
  const [dpr, setDpr] = useState(1.25);
  const scrollRef = useRef(0);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRef.current = Math.min(1, Math.max(0, window.scrollY / max));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (motionMode === "lite" || !webglReady) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    >
      <Canvas
        dpr={[1, dpr]}
        camera={{ position: [0, 0.6, 11.5], fov: 44 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.25)} />
        <ArchitecturalWorld pathname={pathname} theme={theme} scrollRef={scrollRef} />
      </Canvas>
    </div>
  );
}

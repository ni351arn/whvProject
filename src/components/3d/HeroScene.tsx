"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { memo, useMemo, useRef } from "react";
import type { Group, Points } from "three";

function GlassForms() {
  const group = useRef<Group>(null);
  const pointer = useThree((state) => state.pointer);

  useFrame((state, delta) => {
    if (!group.current) return;

    const targetX = pointer.x * 0.22;
    const targetY = pointer.y * 0.16;
    group.current.rotation.y += (targetX - group.current.rotation.y) * Math.min(1, delta * 3);
    group.current.rotation.x += (-targetY - group.current.rotation.x) * Math.min(1, delta * 3);
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.08;
  });

  return (
    <group ref={group}>
      <mesh position={[-1.45, 0.18, 0]} rotation={[0.3, 0.25, 0.1]}>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshPhysicalMaterial
          color="#93c5fd"
          roughness={0.12}
          metalness={0.05}
          transmission={0.72}
          transparent
          opacity={0.82}
          thickness={0.7}
          clearcoat={1}
        />
      </mesh>

      <mesh position={[1.25, 0.55, -0.2]} rotation={[0.8, 0.15, 0.55]}>
        <torusGeometry args={[0.58, 0.16, 12, 32]} />
        <meshPhysicalMaterial
          color="#c4b5fd"
          roughness={0.16}
          metalness={0.08}
          transmission={0.5}
          transparent
          opacity={0.86}
          clearcoat={1}
        />
      </mesh>

      <mesh position={[0.95, -0.9, 0.35]} rotation={[0.2, 0.4, -0.3]}>
        <octahedronGeometry args={[0.48, 0]} />
        <meshStandardMaterial color="#60a5fa" roughness={0.22} metalness={0.12} />
      </mesh>

      <mesh position={[-0.55, -0.72, -0.1]}>
        <sphereGeometry args={[0.25, 16, 12]} />
        <meshStandardMaterial color="#e0e7ff" roughness={0.12} metalness={0.2} />
      </mesh>
    </group>
  );
}

function Particles() {
  const points = useRef<Points>(null);
  const positions = useMemo(() => {
    const data = new Float32Array(42 * 3);
    for (let i = 0; i < 42; i += 1) {
      data[i * 3] = (((i * 37) % 101) / 50 - 1) * 2.5;
      data[i * 3 + 1] = (((i * 53) % 89) / 44 - 1) * 1.5;
      data[i * 3 + 2] = (((i * 29) % 67) / 33 - 1);
    }
    return data;
  }, []);

  useFrame((_, delta) => {
    if (points.current) points.current.rotation.y += delta * 0.018;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.018} color="#93c5fd" transparent opacity={0.48} sizeAttenuation />
    </points>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={1.25} />
      <directionalLight position={[3, 4, 5]} intensity={1.7} color="#dbeafe" />
      <pointLight position={[-3, -2, 3]} intensity={2} color="#a78bfa" />
      <GlassForms />
      <Particles />
    </>
  );
}

export const HeroScene = memo(function HeroScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 5], fov: 38 }}
      style={{ width: "100%", height: "100%" }}
    >
      <Scene />
    </Canvas>
  );
});

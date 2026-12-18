'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import type { Mesh } from 'three';
import type { MotionValue } from 'motion/react';
import * as THREE from 'three';

const evidenceNodes = [
  { id: 'project', label: 'Project', position: [-2.15, 1.12, 0.08] as [number, number, number], tint: '#9bcaff' },
  { id: 'source', label: 'Source', position: [2.1, 1.25, -0.16] as [number, number, number], tint: '#a8e4ef' },
  { id: 'skill', label: 'Skill', position: [2.25, -0.86, 0.08] as [number, number, number], tint: '#b8abff' },
  { id: 'credential', label: 'Credential', position: [-2.05, -1.22, -0.12] as [number, number, number], tint: '#a8e4ef' },
  { id: 'passport', label: 'Passport', position: [0.05, 2.25, -0.28] as [number, number, number], tint: '#dcecff' },
];

const connections: [string, string][] = [
  ['project', 'source'], ['source', 'skill'], ['skill', 'credential'],
  ['credential', 'project'], ['source', 'passport'], ['passport', 'project'], ['passport', 'skill'],
];

function createPassportShape() {
  const shape = new THREE.Shape();
  const width = 1.78;
  const height = 2.36;
  const radius = 0.16;
  shape.moveTo(-width / 2 + radius, -height / 2);
  shape.lineTo(width / 2 - radius, -height / 2);
  shape.quadraticCurveTo(width / 2, -height / 2, width / 2, -height / 2 + radius);
  shape.lineTo(width / 2, height / 2 - radius);
  shape.quadraticCurveTo(width / 2, height / 2, width / 2 - radius, height / 2);
  shape.lineTo(-width / 2 + radius, height / 2);
  shape.quadraticCurveTo(-width / 2, height / 2, -width / 2, height / 2 - radius);
  shape.lineTo(-width / 2, -height / 2 + radius);
  shape.quadraticCurveTo(-width / 2, -height / 2, -width / 2 + radius, -height / 2);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    curveSegments: 10,
  });
  geometry.center();
  return geometry;
}

function EvidenceNodes({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const lineGeometry = useMemo(() => {
    const byId = new Map(evidenceNodes.map((node) => [node.id, node.position]));
    const points: Vector3[] = [];
    for (const [from, to] of connections) {
      const start = byId.get(from)!;
      const end = byId.get(to)!;
      points.push(new Vector3(...start), new Vector3(...end));
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  return (
    <>
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial color="#8ec7fa" transparent opacity={0.38} />
      </lineSegments>
      {evidenceNodes.map((node) => (
        <Node key={node.id} {...node} selected={selected === node.id} onSelect={() => onSelect(node.id)} />
      ))}
    </>
  );
}

function Node({
  id,
  label,
  position,
  tint,
  selected,
  onSelect,
}: {
  id: string;
  label: string;
  position: [number, number, number];
  tint: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<Mesh>(null);
  const index = evidenceNodes.findIndex((node) => node.id === id);

  useFrame((state, delta) => {
    if (!ref.current) return;
    const phase = index * 1.17;
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.75 + phase) * 0.045;
    const targetScale = selected ? 1.22 : 1;
    ref.current.scale.setScalar(THREE.MathUtils.damp(ref.current.scale.x, targetScale, 8, delta));
  });

  return (
    <group position={position} onClick={(event) => { event.stopPropagation(); onSelect(); }}>
      <mesh ref={ref}>
        <sphereGeometry args={[selected ? 0.105 : 0.075, 24, 24]} />
        <meshPhysicalMaterial color={tint} emissive={tint} emissiveIntensity={selected ? 1.5 : 0.6} metalness={0.42} roughness={0.22} clearcoat={0.9} />
      </mesh>
      <mesh rotation={[0.2, 0.25, 0]}>
        <torusGeometry args={[selected ? 0.18 : 0.135, 0.006, 8, 36]} />
        <meshBasicMaterial color={tint} transparent opacity={selected ? 0.9 : 0.38} />
      </mesh>
    </group>
  );
}

function PassportArtifact({
  progress,
  selected,
  onSelect,
  compact,
}: {
  progress: MotionValue<number>;
  selected: string;
  onSelect: (id: string) => void;
  compact: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const cardGeometry = useMemo(createPassportShape, []);
  const particles = useMemo(() => {
    const values = new Float32Array(compact ? 72 : 210);
    for (let i = 0; i < values.length; i += 3) {
      const seed = i / 3;
      values[i] = Math.sin(seed * 127.1) * 3.8;
      values[i + 1] = Math.cos(seed * 311.7) * 2.7;
      values[i + 2] = Math.sin(seed * 74.7) * 2.4 - 1.2;
    }
    return values;
  }, [compact]);

  useFrame((state, delta) => {
    if (!group.current) return;
    const p = THREE.MathUtils.clamp(progress.get(), 0, 1);
    const pointer = state.pointer;
    const targetY = pointer.x * 0.15 + p * 0.62 + Math.sin(state.clock.elapsedTime * 0.22) * 0.018;
    const targetX = -pointer.y * 0.11 + p * 0.1;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 4.5, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 4.5, delta);
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, 0.48 - p * 1.18, 4, delta);
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, -p * 0.42, 4, delta);
    const scale = 0.88 - p * 0.16;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, scale, 4, delta));
  });

  return (
    <>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#9bcaff" size={compact ? 0.012 : 0.016} transparent opacity={0.52} sizeAttenuation />
      </points>
      <group ref={group} position={[0.48, 0, 0]}>
        <mesh geometry={cardGeometry}>
          <meshPhysicalMaterial color="#101b2b" metalness={0.68} roughness={0.24} clearcoat={0.95} clearcoatRoughness={0.15} emissive="#10203a" emissiveIntensity={0.32} />
        </mesh>
        <mesh position={[0, 0, 0.105]}>
          <planeGeometry args={[1.68, 2.25]} />
          <meshBasicMaterial color="#101b2b" transparent opacity={0.92} />
        </mesh>
        <mesh position={[0, 0, 0.119]}>
          <torusGeometry args={[0.43, 0.009, 8, 80]} />
          <meshBasicMaterial color="#8ec7fa" transparent opacity={0.72} />
        </mesh>
        <mesh position={[0, 0, 0.12]}>
          <sphereGeometry args={[0.31, 40, 32]} />
          <meshPhysicalMaterial color="#9bcaff" metalness={0.52} roughness={0.16} clearcoat={1} emissive="#5e9edc" emissiveIntensity={0.42} />
        </mesh>
        <mesh position={[0, 0, 0.47]}>
          <sphereGeometry args={[0.11, 32, 24]} />
          <meshBasicMaterial color="#eff8ff" />
        </mesh>
        <mesh position={[0, -0.75, 0.12]}>
          <boxGeometry args={[0.94, 0.018, 0.012]} />
          <meshBasicMaterial color="#8ec7fa" transparent opacity={0.55} />
        </mesh>
        <mesh position={[-0.34, 0.83, 0.12]}>
          <boxGeometry args={[0.26, 0.028, 0.012]} />
          <meshBasicMaterial color="#dcecff" transparent opacity={0.9} />
        </mesh>
        <mesh position={[0.38, 0.83, 0.12]}>
          <boxGeometry args={[0.24, 0.028, 0.012]} />
          <meshBasicMaterial color="#b8abff" transparent opacity={0.72} />
        </mesh>
        <mesh position={[0, 1.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.1, 0.006, 8, 96]} />
          <meshBasicMaterial color="#a8e4ef" transparent opacity={0.3} />
        </mesh>
        <EvidenceNodes selected={selected} onSelect={onSelect} />
      </group>
    </>
  );
}

export default function HeroEvidenceScene({
  progress,
  selected,
  onSelect,
  compact = false,
}: {
  progress: MotionValue<number>;
  selected: string;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  return (
    <Canvas
      aria-label="Interactive 3D network connecting projects, sources, skills, credentials, and a passport"
      dpr={compact ? 1 : [1, 1.35]}
      camera={{ position: [0, 0, 8.2], fov: 38 }}
      gl={{ alpha: true, antialias: !compact, powerPreference: 'high-performance' }}
      fallback={<div className="h-full w-full bg-[radial-gradient(ellipse,rgba(86,146,219,.18),transparent_65%)]" />}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 6]} intensity={2.3} color="#dcecff" />
      <pointLight position={[-3, 1, 4]} intensity={28} color="#57a9ee" distance={10} />
      <pointLight position={[3, -2, -1]} intensity={16} color="#9884ff" distance={9} />
      <PassportArtifact progress={progress} selected={selected} onSelect={onSelect} compact={compact} />
    </Canvas>
  );
}

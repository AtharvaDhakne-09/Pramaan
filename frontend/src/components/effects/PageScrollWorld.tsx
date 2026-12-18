'use client';

import { useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import * as THREE from 'three';

const stops = [
  { at: 0, x: 2.7, y: 0.15, z: 0, scale: 0.96, tilt: -0.3 },
  { at: 0.18, x: -2.6, y: -0.55, z: -0.6, scale: 1.12, tilt: 0.55 },
  { at: 0.38, x: 2.45, y: 0.45, z: -0.3, scale: 1.04, tilt: 1.25 },
  { at: 0.58, x: -2.25, y: 0.25, z: -0.8, scale: 1.28, tilt: 2.1 },
  { at: 0.78, x: 2.1, y: -0.45, z: -0.2, scale: 1.12, tilt: 2.8 },
  { at: 1, x: -0.3, y: 0.25, z: -0.6, scale: 0.94, tilt: 3.55 },
] as const;

function sample(progress: number, key: 'x' | 'y' | 'z' | 'scale' | 'tilt') {
  for (let i = 0; i < stops.length - 1; i += 1) {
    const left = stops[i];
    const right = stops[i + 1];
    if (progress <= right.at) {
      const t = THREE.MathUtils.smoothstep(progress, left.at, right.at);
      return THREE.MathUtils.lerp(left[key], right[key], t);
    }
  }
  return stops[stops.length - 1][key];
}

function ScrollRelic({ progress }: { progress: MotionValue<number> }) {
  const relic = useRef<THREE.Group>(null);
  const stars = useMemo(() => {
    const data = new Float32Array(330 * 3);
    for (let i = 0; i < 330; i += 1) {
      const seed = i + 1;
      data[i * 3] = Math.sin(seed * 127.1) * 8.8;
      data[i * 3 + 1] = Math.cos(seed * 311.7) * 5.2;
      data[i * 3 + 2] = Math.sin(seed * 74.7) * 5.5 - 2;
    }
    return data;
  }, []);
  const links = useMemo(() => {
    const vertices = [
      [-1.9, 0.95, 0.05], [-0.15, 1.85, -0.4], [1.8, 0.85, -0.1],
      [1.65, -1.1, 0.1], [0.05, -1.85, -0.3], [-1.8, -0.95, 0.05],
      [-1.9, 0.95, 0.05], [0.05, -1.85, -0.3], [1.8, 0.85, -0.1],
    ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
    return new THREE.BufferGeometry().setFromPoints(vertices);
  }, []);

  useFrame((state, delta) => {
    if (!relic.current) return;
    const p = THREE.MathUtils.clamp(progress.get(), 0, 1);
    const mobile = state.viewport.width < 5;
    const targetX = mobile ? THREE.MathUtils.clamp(sample(p, 'x'), -0.42, 0.42) : sample(p, 'x');
    relic.current.position.x = THREE.MathUtils.damp(relic.current.position.x, targetX, 3.5, delta);
    relic.current.position.y = THREE.MathUtils.damp(relic.current.position.y, sample(p, 'y'), 3.5, delta);
    relic.current.position.z = THREE.MathUtils.damp(relic.current.position.z, sample(p, 'z'), 3.5, delta);
    const targetScale = mobile ? Math.min(sample(p, 'scale'), 0.72) : sample(p, 'scale');
    relic.current.scale.setScalar(THREE.MathUtils.damp(relic.current.scale.x, targetScale, 3.5, delta));
    relic.current.rotation.y = THREE.MathUtils.damp(relic.current.rotation.y, sample(p, 'tilt') + Math.sin(state.clock.elapsedTime * 0.2) * 0.08, 3, delta);
    relic.current.rotation.x = THREE.MathUtils.damp(relic.current.rotation.x, Math.sin(p * Math.PI * 3) * 0.2, 3, delta);
    relic.current.rotation.z = THREE.MathUtils.damp(relic.current.rotation.z, Math.sin(p * Math.PI * 2) * 0.12, 3, delta);
  });

  return (
    <>
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[stars, 3]} /></bufferGeometry>
        <pointsMaterial color="#c7dcff" size={0.018} transparent opacity={0.48} sizeAttenuation />
      </points>
      <group ref={relic}>
        <mesh>
          <icosahedronGeometry args={[0.76, 2]} />
          <meshPhysicalMaterial color="#4c9de8" emissive="#176fc4" emissiveIntensity={0.34} roughness={0.19} metalness={0.68} clearcoat={1} />
        </mesh>
        <mesh scale={1.025}>
          <icosahedronGeometry args={[0.76, 1]} />
          <meshBasicMaterial color="#b7d8ff" wireframe transparent opacity={0.36} />
        </mesh>
        <mesh rotation={[0.62, 0.08, 0.4]}>
          <torusGeometry args={[1.17, 0.012, 8, 120]} />
          <meshBasicMaterial color="#b4d6ff" transparent opacity={0.72} />
        </mesh>
        <mesh rotation={[1.24, 0.5, -0.52]}>
          <torusGeometry args={[1.42, 0.006, 6, 120]} />
          <meshBasicMaterial color="#ba9fff" transparent opacity={0.56} />
        </mesh>
        <mesh rotation={[0.18, -0.2, 0.6]}>
          <torusGeometry args={[1.7, 0.004, 6, 120]} />
          <meshBasicMaterial color="#7fe4e2" transparent opacity={0.38} />
        </mesh>
        <lineSegments geometry={links}>
          <lineBasicMaterial color="#a9d6ff" transparent opacity={0.42} />
        </lineSegments>
        {[
          [-1.9, 0.95, 0.05], [-0.15, 1.85, -0.4], [1.8, 0.85, -0.1],
          [1.65, -1.1, 0.1], [0.05, -1.85, -0.3], [-1.8, -0.95, 0.05],
        ].map(([x, y, z], index) => (
          <mesh key={index} position={[x, y, z]}>
            <sphereGeometry args={[index === 1 ? 0.095 : 0.065, 18, 18]} />
            <meshPhysicalMaterial color={index % 2 ? '#c3adff' : '#aee9ef'} emissive={index % 2 ? '#8d6be0' : '#559bd8'} emissiveIntensity={0.9} roughness={0.18} metalness={0.45} />
          </mesh>
        ))}
      </group>
    </>
  );
}

export function PageScrollWorld() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.12, 0.88, 1], [0.5, 0.66, 0.66, 0.52]);
  if (reduced) return null;

  return (
    <motion.div aria-hidden="true" style={{ opacity }} className="pointer-events-none absolute inset-0">
      <Canvas dpr={[1, 1.3]} camera={{ position: [0, 0, 8], fov: 44 }} gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 4, 6]} intensity={1.8} color="#d9eaff" />
        <pointLight position={[-3, 2, 2]} intensity={18} color="#42a7f5" distance={8} />
        <pointLight position={[2, -2, 1]} intensity={12} color="#9371ed" distance={8} />
        <ScrollRelic progress={scrollYProgress} />
      </Canvas>
    </motion.div>
  );
}

export function ScrollDepthCard({
  children,
  className,
  index = 0,
}: {
  children: ReactNode;
  className: string;
  index?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 95%', 'end 5%'] });
  const rotateX = useTransform(scrollYProgress, [0, 0.42, 0.58, 1], [10, 0, 0, -10]);
  const rotateY = useTransform(scrollYProgress, [0, 0.5, 1], [index % 2 ? -9 : 9, 0, index % 2 ? 9 : -9]);
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [42, 0, -42]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.94, 1, 0.94]);
  const opacity = useTransform(scrollYProgress, [0, 0.18, 0.82, 1], [0.4, 1, 1, 0.4]);

  return (
    <motion.div
      ref={ref}
      style={reduced ? undefined : { rotateX, rotateY, y, scale, opacity, transformPerspective: 1200, transformStyle: 'preserve-3d' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

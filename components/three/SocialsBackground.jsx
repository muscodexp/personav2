"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ─────────────────────────────────────────
   Neon streaks, floating orbs, and energetic
   particle trails in a dark space.
   ───────────────────────────────────────── */

/* ── Neon streak lines ── */
const STREAK_COUNT = 14;

function NeonStreak({ index }) {
  const ref = useRef();
  const offset = index * 0.9;
  const isRight = index % 2 === 0;

  const { geometry, color } = useMemo(() => {
    const pts = [];
    const segs = 60;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      pts.push(
        new THREE.Vector3(
          (isRight ? 1 : -1) * (2 + index * 0.6) + Math.sin(t * Math.PI * 3 + offset) * 1.2,
          (t - 0.5) * 16,
          -3 - index * 0.5
        )
      );
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const colors = [
      new THREE.Color("#00f2ea"),
      new THREE.Color("#ff0050"),
      new THREE.Color("#9147ff"),
      new THREE.Color("#e1306c"),
    ];
    return { geometry: geo, color: colors[index % colors.length] };
  }, [index, offset, isRight]);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.3 + offset;
    ref.current.position.y = Math.sin(t) * 0.8;
    ref.current.rotation.z = Math.sin(t * 0.5) * 0.03;
  });

  return (
    <line ref={ref} geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={0.2} linewidth={1} />
    </line>
  );
}

/* ── Floating neon orbs ── */
function NeonOrbs() {
  const orbs = useMemo(() =>
    Array.from({ length: 6 }).map((_, i) => ({
      pos: [(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10, -4 - Math.random() * 6],
      size: 0.3 + Math.random() * 0.5,
      color: ["#00f2ea", "#ff0050", "#9147ff", "#f77737", "#e1306c", "#bf94ff"][i],
      phase: Math.random() * Math.PI * 2,
    })),
  []);

  return orbs.map((orb, i) => <Orb key={i} {...orb} />);
}

function Orb({ pos, size, color, phase }) {
  const ref = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.4 + phase;
    ref.current.position.y = pos[1] + Math.sin(t) * 0.8;
    ref.current.position.x = pos[0] + Math.cos(t * 0.7) * 0.4;
    const s = size * (1 + Math.sin(t * 1.5) * 0.15);
    ref.current.scale.set(s, s, s);
  });

  return (
    <mesh ref={ref} position={pos}>
      <sphereGeometry args={[1, 12, 12]} />
      <meshBasicMaterial color={color} transparent opacity={0.14} />
    </mesh>
  );
}

/* ── Energetic particle spray ── */
const SPRAY_COUNT = 400;
const sprayVertex = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aColorId;
  uniform float uTime;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float t = uTime * 0.2 + aPhase;
    vec3 pos = position;
    pos.x += sin(t * 1.2) * 0.5;
    pos.y += cos(t * 0.8) * 0.6;
    pos.z += sin(t * 0.5) * 0.3;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (130.0 / -mv.z);
    gl_Position = projectionMatrix * mv;

    float depth = smoothstep(-14.0, 2.0, mv.z);
    vAlpha = depth * 0.5;

    vec3 c1 = vec3(0.0, 0.95, 0.92);  // cyan
    vec3 c2 = vec3(1.0, 0.0, 0.31);   // red
    vec3 c3 = vec3(0.57, 0.28, 1.0);  // purple
    float id = mod(aColorId, 3.0);
    vColor = id < 1.0 ? c1 : (id < 2.0 ? c2 : c3);
  }
`;
const sprayFrag = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.1, d) * vAlpha;
    gl_FragColor = vec4(vColor, a);
  }
`;

function SprayParticles() {
  const uniforms = useRef({ uTime: { value: 0 } });
  const { positions, sizes, phases, colorIds } = useMemo(() => {
    const p = new Float32Array(SPRAY_COUNT * 3);
    const s = new Float32Array(SPRAY_COUNT);
    const ph = new Float32Array(SPRAY_COUNT);
    const c = new Float32Array(SPRAY_COUNT);
    for (let i = 0; i < SPRAY_COUNT; i++) {
      p[i * 3] = (Math.random() - 0.5) * 20;
      p[i * 3 + 1] = (Math.random() - 0.5) * 14;
      p[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
      s[i] = Math.random() * 2.8 + 0.5;
      ph[i] = Math.random() * Math.PI * 2;
      c[i] = Math.floor(Math.random() * 3);
    }
    return { positions: p, sizes: s, phases: ph, colorIds: c };
  }, []);

  useFrame((_, delta) => { uniforms.current.uTime.value += delta; });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aColorId" args={[colorIds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={sprayVertex}
        fragmentShader={sprayFrag}
        uniforms={uniforms.current}
        transparent depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function SocialsBackground() {
  return (
    <div className="scene-container">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 58 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        style={{ background: "linear-gradient(180deg, #06060e 0%, #0a0a14 100%)" }}
      >
        <fog attach="fog" args={["#06060e", 5, 18]} />
        {Array.from({ length: STREAK_COUNT }).map((_, i) => (
          <NeonStreak key={i} index={i} />
        ))}
        <NeonOrbs />
        <SprayParticles />
      </Canvas>
    </div>
  );
}

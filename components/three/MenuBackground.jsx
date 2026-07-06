"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ─────────────────────────────────────────────
   Floating angular particles in a dark void.
   Subtle red ↔ cyan colour shifts, faint grid.
   ───────────────────────────────────────────── */

const PARTICLE_COUNT = 600;

/* ── vertex / fragment for the particles ── */
const particleVertex = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float t = uTime * 0.18 + aPhase;
    vec3 pos = position;
    pos.x += sin(t * 1.1) * 0.6;
    pos.y += cos(t * 0.7) * 0.4;
    pos.z += sin(t * 0.5) * 0.3;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * (180.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;

    float depth = smoothstep(-12.0, 2.0, mvPos.z);
    vAlpha = depth * 0.7;

    float colorMix = sin(t * 0.3) * 0.5 + 0.5;
    vColor = mix(vec3(0.77, 0.0, 0.1), vec3(0.24, 0.89, 1.0), colorMix);
  }
`;

const particleFrag = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.15, d) * vAlpha;
    gl_FragColor = vec4(vColor, a);
  }
`;

function Particles() {
  const ref = useRef();
  const uniforms = useRef({ uTime: { value: 0 } });

  const { positions, scales, phases } = useMemo(() => {
    const p = new Float32Array(PARTICLE_COUNT * 3);
    const s = new Float32Array(PARTICLE_COUNT);
    const ph = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      p[i * 3] = (Math.random() - 0.5) * 20;
      p[i * 3 + 1] = (Math.random() - 0.5) * 14;
      p[i * 3 + 2] = (Math.random() - 0.5) * 16 - 4;
      s[i] = Math.random() * 3.5 + 0.8;
      ph[i] = Math.random() * Math.PI * 2;
    }
    return { positions: p, scales: s, phases: ph };
  }, []);

  useFrame((_, delta) => {
    uniforms.current.uTime.value += delta;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={particleVertex}
        fragmentShader={particleFrag}
        uniforms={uniforms.current}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* ── Faint grid plane ── */
function GridFloor() {
  const ref = useRef();
  useFrame((state) => {
    ref.current.position.z = -(state.clock.elapsedTime * 0.3 % 2);
  });
  return (
    <group ref={ref} position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <gridHelper args={[40, 40, 0x1a0008, 0x0a0a12]} />
    </group>
  );
}

/* ── Slow-rotating angular shape ── */
function CentralGeo() {
  const ref = useRef();
  useFrame((_, delta) => {
    ref.current.rotation.y += delta * 0.08;
    ref.current.rotation.x += delta * 0.04;
  });
  return (
    <mesh ref={ref} position={[0, 0, -6]}>
      <icosahedronGeometry args={[2.2, 0]} />
      <meshBasicMaterial color="#1a0008" wireframe transparent opacity={0.15} />
    </mesh>
  );
}

export default function MenuBackground() {
  return (
    <div className="scene-container">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        style={{ background: "linear-gradient(180deg, #04060f 0%, #0a0a12 100%)" }}
      >
        <fog attach="fog" args={["#04060f", 6, 18]} />
        <Particles />
        <GridFloor />
        <CentralGeo />
      </Canvas>
    </div>
  );
}

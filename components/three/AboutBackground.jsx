"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ─────────────────────────────────────────
   Warm dark atmosphere with soft flowing
   ribbon tubes and a pulsing red/amber glow.
   ───────────────────────────────────────── */

const RIBBON_COUNT = 8;

function Ribbon({ index }) {
  const ref = useRef();
  const offset = index * 1.3;
  const curve = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      pts.push(
        new THREE.Vector3(
          Math.sin(t * Math.PI * 2 + offset) * 3.5 + (index - RIBBON_COUNT / 2) * 0.8,
          (t - 0.5) * 12,
          Math.cos(t * Math.PI * 3 + offset) * 2 - 5
        )
      );
    }
    return new THREE.CatmullRomCurve3(pts);
  }, [index, offset]);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.2 + offset;
    ref.current.rotation.y = Math.sin(t) * 0.08;
    ref.current.position.y = Math.sin(t * 0.5) * 0.3;
  });

  const hue = 0.0 + index * 0.012;
  const color = new THREE.Color().setHSL(hue, 0.8, 0.15 + index * 0.03);

  return (
    <mesh ref={ref}>
      <tubeGeometry args={[curve, 64, 0.06 + index * 0.01, 6, false]} />
      <meshBasicMaterial color={color} transparent opacity={0.35} />
    </mesh>
  );
}

/* ── Floating warm particles ── */
const WARM_COUNT = 300;
const warmVertex = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float t = uTime * 0.15 + aPhase;
    vec3 pos = position;
    pos.x += sin(t * 0.9) * 0.4;
    pos.y += cos(t * 0.6) * 0.5;
    pos.z += sin(t * 0.4) * 0.3;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (120.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
    float depth = smoothstep(-14.0, 2.0, mv.z);
    vAlpha = depth * 0.55;
    float m = sin(t * 0.25) * 0.5 + 0.5;
    vColor = mix(vec3(0.85, 0.2, 0.05), vec3(0.9, 0.55, 0.1), m);
  }
`;
const warmFrag = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.1, d) * vAlpha;
    gl_FragColor = vec4(vColor, a);
  }
`;

function WarmParticles() {
  const uniforms = useRef({ uTime: { value: 0 } });
  const { positions, sizes, phases } = useMemo(() => {
    const p = new Float32Array(WARM_COUNT * 3);
    const s = new Float32Array(WARM_COUNT);
    const ph = new Float32Array(WARM_COUNT);
    for (let i = 0; i < WARM_COUNT; i++) {
      p[i * 3] = (Math.random() - 0.5) * 18;
      p[i * 3 + 1] = (Math.random() - 0.5) * 14;
      p[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
      s[i] = Math.random() * 3 + 0.6;
      ph[i] = Math.random() * Math.PI * 2;
    }
    return { positions: p, sizes: s, phases: ph };
  }, []);

  useFrame((_, delta) => { uniforms.current.uTime.value += delta; });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={warmVertex}
        fragmentShader={warmFrag}
        uniforms={uniforms.current}
        transparent depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* ── Pulsing glow sphere ── */
function GlowOrb() {
  const ref = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const s = 1.0 + Math.sin(t * 0.6) * 0.15;
    ref.current.scale.set(s, s, s);
  });
  return (
    <mesh ref={ref} position={[2, -1, -8]}>
      <sphereGeometry args={[2.5, 16, 16]} />
      <meshBasicMaterial color="#3a0800" transparent opacity={0.12} />
    </mesh>
  );
}

export default function AboutBackground() {
  return (
    <div className="scene-container">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 55 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        style={{ background: "linear-gradient(180deg, #0c0404 0%, #12080a 100%)" }}
      >
        <fog attach="fog" args={["#0c0404", 5, 18]} />
        {Array.from({ length: RIBBON_COUNT }).map((_, i) => (
          <Ribbon key={i} index={i} />
        ))}
        <WarmParticles />
        <GlowOrb />
      </Canvas>
    </div>
  );
}

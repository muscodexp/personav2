"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ─────────────────────────────────────────
   Deep blue digital grid with ascending
   data particles — matrix / tech feel.
   ───────────────────────────────────────── */

/* ── Ascending data points ── */
const DATA_COUNT = 500;
const dataVertex = /* glsl */ `
  attribute float aSize;
  attribute float aSpeed;
  attribute float aPhase;
  uniform float uTime;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec3 pos = position;
    pos.y = mod(pos.y + uTime * aSpeed, 16.0) - 8.0;
    pos.x += sin(uTime * 0.3 + aPhase) * 0.2;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (140.0 / -mv.z);
    gl_Position = projectionMatrix * mv;

    float depth = smoothstep(-16.0, 2.0, mv.z);
    vAlpha = depth * 0.6;
    float m = sin(aPhase + uTime * 0.2) * 0.5 + 0.5;
    vColor = mix(vec3(0.06, 0.09, 0.38), vec3(0.52, 0.96, 1.0), m);
  }
`;
const dataFrag = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.08, d) * vAlpha;
    gl_FragColor = vec4(vColor, a);
  }
`;

function DataParticles() {
  const uniforms = useRef({ uTime: { value: 0 } });
  const { positions, sizes, speeds, phases } = useMemo(() => {
    const p = new Float32Array(DATA_COUNT * 3);
    const s = new Float32Array(DATA_COUNT);
    const sp = new Float32Array(DATA_COUNT);
    const ph = new Float32Array(DATA_COUNT);
    for (let i = 0; i < DATA_COUNT; i++) {
      p[i * 3] = (Math.random() - 0.5) * 22;
      p[i * 3 + 1] = Math.random() * 16 - 8;
      p[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
      s[i] = Math.random() * 2.5 + 0.5;
      sp[i] = Math.random() * 0.8 + 0.2;
      ph[i] = Math.random() * Math.PI * 2;
    }
    return { positions: p, sizes: s, speeds: sp, phases: ph };
  }, []);

  useFrame((_, delta) => { uniforms.current.uTime.value += delta; });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={dataVertex}
        fragmentShader={dataFrag}
        uniforms={uniforms.current}
        transparent depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* ── Scrolling grid floor ── */
function BlueGrid() {
  const ref = useRef();
  useFrame((state) => {
    ref.current.position.z = -(state.clock.elapsedTime * 0.4 % 2);
  });
  return (
    <group ref={ref} position={[0, -6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <gridHelper args={[50, 50, 0x0a2266, 0x081044]} />
    </group>
  );
}

/* ── Wireframe box ring ── */
function DataRing() {
  const ref = useRef();
  useFrame((_, delta) => {
    ref.current.rotation.y += delta * 0.05;
    ref.current.rotation.z += delta * 0.02;
  });

  const boxes = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      arr.push({
        pos: [Math.cos(angle) * 5, Math.sin(angle) * 5, -8],
        rot: [angle, angle * 0.5, 0],
        scale: 0.4 + Math.random() * 0.3,
      });
    }
    return arr;
  }, []);

  return (
    <group ref={ref}>
      {boxes.map((b, i) => (
        <mesh key={i} position={b.pos} rotation={b.rot} scale={b.scale}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="#1a3eff" wireframe transparent opacity={0.12} />
        </mesh>
      ))}
    </group>
  );
}

export default function ResumeBackground() {
  return (
    <div className="scene-container">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 58 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        style={{ background: "linear-gradient(180deg, #030820 0%, #0a0e2a 100%)" }}
      >
        <fog attach="fog" args={["#030820", 6, 22]} />
        <DataParticles />
        <BlueGrid />
        <DataRing />
      </Canvas>
    </div>
  );
}

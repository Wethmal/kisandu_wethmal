import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

// Glass crystals spread down the page; the camera travels past them as you scroll.
const CRYSTALS = [
  { p: [-5.5, 1.2, -2], s: 1.1, g: 'ico' },
  { p: [5.8, -1.5, -3], s: 1.4, g: 'oct' },
  { p: [-6.2, -5, -1.5], s: 0.8, g: 'dod' },
  { p: [5, -8, -1], s: 1.0, g: 'ico' },
  { p: [-5, -11.5, -2.5], s: 1.5, g: 'oct' },
  { p: [6.5, -14, -2], s: 0.9, g: 'dod' },
  { p: [-5.8, -17.5, -1], s: 1.2, g: 'ico' },
  { p: [5.5, -20, -2.5], s: 1.3, g: 'oct' },
];
const TRAVEL = 20; // world units the camera descends over the whole story

function Crystal({ p, s, g }) {
  const ref = useRef();
  useFrame((_, dt) => { ref.current.rotation.x += dt * 0.15; ref.current.rotation.y += dt * 0.25; });
  return (
    <Float speed={1.5} rotationIntensity={0.6} floatIntensity={1.2}>
      <mesh ref={ref} position={p} scale={s}>
        {g === 'ico' && <icosahedronGeometry args={[1, 0]} />}
        {g === 'oct' && <octahedronGeometry args={[1, 0]} />}
        {g === 'dod' && <dodecahedronGeometry args={[1, 0]} />}
        <meshPhysicalMaterial
          color="#ff5a5a" transmission={0.92} thickness={2} roughness={0.08} metalness={0.15} ior={1.7}
          attenuationColor="#7f0000" attenuationDistance={1.2}
          iridescence={1} iridescenceIOR={1.3} clearcoat={1} flatShading envMapIntensity={1.6}
        />
      </mesh>
    </Float>
  );
}

function Particles({ count }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 26;
      a[i * 3 + 1] = 6 - Math.random() * (TRAVEL + 14);
      a[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    }
    return a;
  }, [count]);
  useFrame((_, dt) => { ref.current.rotation.y += dt * 0.015; });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="#ff8a8a" transparent opacity={0.8} sizeAttenuation depthWrite={false} />
    </points>
  );
}

// Camera follows scroll (down through the scene) and drifts toward the mouse.
function Rig({ progress }) {
  useFrame(({ camera, pointer }) => {
    const y = -progress.get() * TRAVEL;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.9, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, y + pointer.y * 0.6, 0.08);
    camera.lookAt(0, camera.position.y - pointer.y * 0.6, 0);
  });
  return null;
}

export default function Scene3D({ progress }) {
  return (
    <Canvas
      className="!fixed inset-0 z-0 !pointer-events-none"
      eventSource={document.getElementById('root')}
      eventPrefix="client"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 8], fov: 50 }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 2, 4]} intensity={30} color="#ff3b3b" />
      {/* local light-formers: reflections without fetching an HDR file */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} color="#ffffff" position={[0, 5, -5]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={6} color="#ff2a2a" position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="ring" intensity={3} color="#ffb347" position={[5, -2, 2]} rotation-y={-Math.PI / 2} scale={3} />
      </Environment>
      {CRYSTALS.map((c, i) => <Crystal key={i} {...c} />)}
      <Particles count={2000} />
      <Rig progress={progress} />
    </Canvas>
  );
}

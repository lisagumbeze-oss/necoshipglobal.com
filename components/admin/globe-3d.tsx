"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";

const HUB_PAIRS: Array<[[number, number], [number, number]]> = [
  [[33.94, -118.41], [50.04, 8.57]], // LAX -> FRA
  [[50.04, 8.57], [1.36, 103.99]],   // FRA -> SIN
  [[41.97, -87.91], [25.25, 55.36]], // ORD -> DXB
  [[35.68, 139.65], [33.94, -118.41]], // TYO -> LAX
  [[1.36, 103.99], [-33.87, 151.21]]   // SIN -> SYD
];

function latLngToVec3(lat: number, lng: number, radius = 2): THREE.Vector3 {
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;
  return new THREE.Vector3(
    radius * Math.cos(lngRad) * Math.cos(latRad),
    radius * Math.sin(latRad),
    radius * Math.sin(lngRad) * Math.cos(latRad)
  );
}

function Earth() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.04;
    }
  });

  const positions = useMemo(() => {
    const count = 1800;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 2;
      arr[i * 3] = r * Math.cos(theta) * Math.sin(phi);
      arr[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  return (
    <group>
      <mesh ref={meshRef}>
        <sphereGeometry args={[2, 48, 48]} />
        <meshBasicMaterial color="#0A3A6E" wireframe transparent opacity={0.32} />
      </mesh>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#D4A72C" size={0.032} transparent opacity={0.85} />
      </points>

      <mesh>
        <sphereGeometry args={[2.12, 48, 48]} />
        <meshBasicMaterial color="#3B82F6" transparent opacity={0.06} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

function Arcs() {
  const groupRef = useRef<THREE.Group>(null);

  const lines = useMemo(() => {
    return HUB_PAIRS.map(([start, end]) => {
      const a = latLngToVec3(start[0], start[1]);
      const b = latLngToVec3(end[0], end[1]);
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5).normalize().multiplyScalar(2.75);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const pts = curve.getPoints(48);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: "#D4A72C", transparent: true, opacity: 0.7 });
      return new THREE.Line(geo, mat);
    });
  }, []);

  useFrame((state) => {
    lines.forEach((line, idx) => {
      const mat = line.material as THREE.LineBasicMaterial;
      mat.opacity = 0.45 + 0.35 * Math.sin(state.clock.elapsedTime * 2 + idx);
    });
  });

  return (
    <group ref={groupRef}>
      {lines.map((line, idx) => (
        <primitive key={idx} object={line} />
      ))}
    </group>
  );
}

export function Globe3DCanvas() {
  return (
    <div className="h-[64vh] min-h-[380px] w-full overflow-hidden rounded-card border border-slate-800 bg-[#041730]">
      <Canvas camera={{ position: [0, 0, 5.8], fov: 45 }}>
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={0.6} />
        <Stars radius={90} depth={45} count={900} factor={3.5} saturation={0} fade speed={0.8} />
        <Earth />
        <Arcs />
        <OrbitControls
          enablePan={false}
          enableZoom
          minDistance={3.2}
          maxDistance={9.5}
          autoRotate
          autoRotateSpeed={0.45}
        />
      </Canvas>
    </div>
  );
}

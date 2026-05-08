import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sphere } from "@react-three/drei";
import * as THREE from "three";

export function EarthMesh({ kp = 0 }) {
  const earthRef  = useRef();
  const cloudsRef = useRef();

  useFrame(() => {
    if (earthRef.current)  earthRef.current.rotation.y  += 0.0005;
    if (cloudsRef.current) cloudsRef.current.rotation.y += 0.00035;
  });

  return (
    <group>
      {/* Ocean base */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[2, 48, 48]} />
        <meshPhongMaterial
          color="#1a4a8a"
          emissive="#061830"
          specular="#4488ff"
          shininess={40}
        />
      </mesh>

      {/* Continent layer — slightly larger, partial coverage via opacity */}
      <mesh rotation={[0.3, 0.8, 0.1]}>
        <sphereGeometry args={[2.001, 32, 32]} />
        <meshPhongMaterial
          color="#2d6e2d"
          emissive="#0a1a0a"
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </mesh>

      {/* Cloud layer */}
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[2.03, 32, 32]} />
        <meshPhongMaterial
          color="#ffffff"
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

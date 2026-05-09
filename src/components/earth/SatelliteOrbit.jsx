import React, { useRef, useMemo, memo } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Trail } from "@react-three/drei";
import * as THREE from "three";
import { getRiskColor } from "../../utils/riskColorMapper";
import { ISRO_TLE_DATA, computeOrbitalPosition } from "./orbitalData";

// Visual scale: Earth real radius 6371km → scene 2 units
const EARTH_R_KM    = 6371;
const SCENE_EARTH_R = 2.0;
const KM_TO_SCENE   = SCENE_EARTH_R / EARTH_R_KM;

export const SatelliteOrbit = memo(({ satellite, riskScore=0, isSelected, onClick }) => {
  const satRef   = useRef();
  const auraRef  = useRef();
  const posRef   = useRef({ x:0, y:0, z:0 });

  // Get real TLE data for this satellite
  const tleData  = ISRO_TLE_DATA[satellite.id] || ISRO_TLE_DATA["cartosat-3"];
  const color    = getRiskColor(riskScore);

  // Build real orbit ring from actual orbital elements
  const orbitPoints = useMemo(() => {
    const pts = [];
    const steps = 128;
    const { altitude_km, inclination, raan, isMoon, isL1 } = tleData;

    if (isL1 || isMoon) return [];

    const orbitRadius = (EARTH_R_KM + altitude_km) * KM_TO_SCENE;
    const incRad      = (inclination * Math.PI) / 180;
    const raanRad     = (raan       * Math.PI) / 180;

    for (let i = 0; i <= steps; i++) {
      const angle  = (i / steps) * Math.PI * 2;
      const cosA   = Math.cos(angle);
      const sinA   = Math.sin(angle);
      const cosR   = Math.cos(raanRad);
      const sinR   = Math.sin(raanRad);
      const cosI   = Math.cos(incRad);
      const sinI   = Math.sin(incRad);

      // ECI coordinates
      const x = orbitRadius * (cosR * cosA - sinR * sinA * cosI);
      const z = orbitRadius * (sinR * cosA + cosR * sinA * cosI);
      const y = orbitRadius * (sinA * sinI);
      pts.push(new THREE.Vector3(x, y, z));
    }
    return pts;
  }, [tleData]);

  const orbitGeo = useMemo(() => {
    if (!orbitPoints.length) return null;
    return new THREE.BufferGeometry().setFromPoints(orbitPoints);
  }, [orbitPoints]);

  // Animate satellite along real orbit
  useFrame(({ clock }) => {
    const t   = clock.getElapsedTime() * 1000 * 60; // speed up 60x for visibility
    const pos = computeOrbitalPosition(tleData, t);
    posRef.current = pos;

    if (satRef.current) {
      satRef.current.position.set(pos.x, pos.y, pos.z);
    }

    if (auraRef.current) {
      const pulseSpeed = riskScore > 80 ? 4 : riskScore > 60 ? 2.5 : 1;
      const pulseMag   = riskScore > 80 ? 0.25 : 0.08;
      const t2 = clock.getElapsedTime();
      auraRef.current.scale.setScalar(1 + Math.sin(t2 * pulseSpeed) * pulseMag);
      auraRef.current.material.opacity =
        riskScore > 80 ? 0.35 + Math.sin(t2*pulseSpeed)*0.15 :
        riskScore > 60 ? 0.22 : 0.12;
    }
  });

  const orbitAlpha = isSelected ? 0.85 : 0.28;
  const auraSize   = 0.09;

  return (
    <group>
      {/* Real orbit ring */}
      {orbitGeo && (
        <line geometry={orbitGeo}>
          <lineBasicMaterial color={color} transparent opacity={orbitAlpha}
            depthWrite={false} blending={THREE.AdditiveBlending} />
        </line>
      )}

      {/* Satellite body */}
      <group ref={satRef}>
        <Trail width={0.02} length={16} color={color}
          attenuation={t => t*t} decay={1}>
          <mesh onClick={onClick}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color={isSelected?"#ffffff":color} toneMapped={false} />
          </mesh>
        </Trail>

        {/* Aura */}
        <mesh ref={auraRef}>
          <sphereGeometry args={[auraSize*3.5, 12, 12]} />
          <meshBasicMaterial color={color} transparent opacity={0.15}
            depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>

        {/* Label */}
        <Html distanceFactor={14} position={[0, auraSize*5.5, 0]}
          center occlude={false} style={{ pointerEvents:"none" }}>
          <div onClick={onClick} style={{
            color, fontSize:9, fontFamily:"Orbitron,sans-serif",
            fontWeight:700, whiteSpace:"nowrap",
            textShadow:`0 0 8px ${color}`,
            padding:"2px 6px", background:"rgba(2,8,23,0.75)",
            borderRadius:4, border:`1px solid ${color}44`,
            letterSpacing:"0.06em", pointerEvents:"auto", cursor:"pointer",
          }}>
            {satellite.shortName || satellite.name?.split("-")[0]}
          </div>
        </Html>
      </group>
    </group>
  );
});

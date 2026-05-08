import React, { useRef, useMemo, memo } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Trail } from "@react-three/drei";
import * as THREE from "three";
import { getRiskColor } from "../../utils/riskColorMapper";

// Convert altitude + orbit type to 3D radius
function orbitRadius(altKm, type) {
  if (type === "L1")    return 9.5;   // toward Sun (+X)
  if (type === "LUNAR") return 5.8;   // Moon-ish distance (scaled)
  if (type === "GEO")   return 4.6;
  // LEO 400–800 km → radius 2.6–3.2
  return 2.5 + ((altKm - 400) / 600) * 0.8;
}

export const SatelliteOrbit = memo(({ satellite, riskScore = 0, isSelected, onClick }) => {
  const satRef   = useRef();
  const angleRef = useRef(satellite.initialAngle ?? Math.random() * Math.PI * 2);
  const radius   = orbitRadius(satellite.altitude, satellite.type);
  const color    = getRiskColor(riskScore);
  const tiltRad  = ((satellite.inclination ?? 0) * Math.PI) / 180;

  // Orbit speed — GEO very slow, LEO faster
  const speed = satellite.type === "GEO" ? 0.008
              : satellite.type === "L1"  ? 0
              : satellite.type === "LUNAR" ? 0.04
              : 0.18 + Math.random() * 0.06;

  // Build orbit ring points
  const orbitPoints = useMemo(() => {
    if (satellite.type === "L1") return [];
    const pts = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(
        Math.cos(a) * radius,
        Math.sin(a) * Math.sin(tiltRad) * radius * 0.35,
        Math.sin(a) * radius,
      ));
    }
    return pts;
  }, [radius, tiltRad, satellite.type]);

  const orbitGeo = useMemo(() => {
    if (!orbitPoints.length) return null;
    return new THREE.BufferGeometry().setFromPoints(orbitPoints);
  }, [orbitPoints]);

  // Aura pulse
  const auraRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Move satellite along orbit
    if (satellite.type !== "L1") {
      angleRef.current += speed * 0.008;
    }

    if (satRef.current) {
      if (satellite.type === "L1") {
        // Fixed position toward Sun
        satRef.current.position.set(9.5, 0.3, 0);
      } else if (satellite.type === "LUNAR") {
        const a = angleRef.current;
        satRef.current.position.set(
          Math.cos(a) * radius,
          Math.sin(a * 0.5) * 1.2,
          Math.sin(a) * radius,
        );
      } else {
        const a = angleRef.current;
        satRef.current.position.set(
          Math.cos(a) * radius,
          Math.sin(a) * Math.sin(tiltRad) * radius * 0.35,
          Math.sin(a) * radius,
        );
      }
    }

    // Aura pulse
    if (auraRef.current) {
      const pulseSpeed = riskScore > 80 ? 4 : riskScore > 60 ? 2.5 : 1;
      const pulseMag   = riskScore > 80 ? 0.25 : 0.1;
      auraRef.current.scale.setScalar(1 + Math.sin(t * pulseSpeed) * pulseMag);
      auraRef.current.material.opacity =
        riskScore > 80
          ? 0.35 + Math.sin(t * pulseSpeed) * 0.15
          : riskScore > 60 ? 0.22 : 0.12;
    }
  });

  const auraSize   = radius * 0.055;
  const orbitAlpha = isSelected ? 0.9 : 0.3;

  return (
    <group>
      {/* Orbit ring */}
      {orbitGeo && (
        <line geometry={orbitGeo}>
          <lineBasicMaterial
            color={color}
            transparent
            opacity={orbitAlpha}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </line>
      )}

      {/* Satellite body + trail */}
      <group ref={satRef}>
        <Trail
          width={0.025}
          length={18}
          color={color}
          attenuation={t => t * t}
          decay={1}
        >
          {/* Satellite dot */}
          <mesh onClick={onClick} >
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshBasicMaterial
              color={isSelected ? "#ffffff" : color}
              toneMapped={false}
            />
          </mesh>
        </Trail>

        {/* Aura glow sphere */}
        <mesh ref={auraRef}>
          <sphereGeometry args={[auraSize * 4, 12, 12]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.15}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Label */}
        <Html
          distanceFactor={14}
          position={[0, auraSize * 6, 0]}
          center
          occlude={false}
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              color,
              fontSize:      9,
              fontFamily:    "Orbitron, sans-serif",
              fontWeight:    700,
              whiteSpace:    "nowrap",
              textShadow:    `0 0 8px ${color}`,
              padding:       "2px 6px",
              background:    "rgba(2,8,23,0.75)",
              borderRadius:  4,
              border:        `1px solid ${color}44`,
              letterSpacing: "0.06em",
              pointerEvents: "auto",
              cursor:        "pointer",
            }}
            onClick={onClick}
          >
            {satellite.shortName}
          </div>
        </Html>
      </group>
    </group>
  );
});

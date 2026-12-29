import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function seededRandom(index) {
  const x = Math.sin(index * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Single-draw-call subtle atmospheric dust field around the Alignment Prism.
 */
export default function DustField({ count = 90, lightMode = false }) {
  const ref = useRef(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededRandom(i * 3) - 0.5) * 9.5;
      positions[i * 3 + 1] = (seededRandom(i * 3 + 1) - 0.5) * 5.2;
      positions[i * 3 + 2] = (seededRandom(i * 3 + 2) - 0.5) * 4.5 - 0.8;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, rawDelta) => {
    if (!ref.current) return;
    ref.current.rotation.y += Math.min(rawDelta, 0.05) * 0.02;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.026}
        color={lightMode ? "#475569" : "#93aeff"}
        transparent
        opacity={lightMode ? 0.24 : 0.34}
        depthWrite={false}
      />
    </points>
  );
}

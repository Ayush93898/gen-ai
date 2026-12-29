import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Builds crisp horizontal document line segments etched inside a glass plate,
 * reinforcing the Resume + Job Brief alignment story without obstructing hero text.
 */
function buildDocumentLinesGeometry(widths, topY = 0.72, stepY = 0.22) {
  const positions = [];
  widths.forEach((w, idx) => {
    const y = topY - idx * stepY;
    const xStart = -0.58;
    positions.push(xStart, y, 0.025, xStart + w, y, 0.025);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

/**
 * Architectural Alignment Prism sculpture:
 * - Two flanking translucent glass document frames (Resume & Job Brief) placed
 *   in the left/right wings on desktop so the headline column stays unobstructed.
 * - A whisper-light nested optical wireframe gyroscope centered deep behind copy.
 * Pure ref mutations inside useFrame — zero per-frame React state updates.
 */
export default function PrismGeometry({
  pointerRef,
  lightMode = false,
  isMobile = false,
}) {
  const groupRef = useRef(null);
  const coreRef = useRef(null);
  const outerRingRef = useRef(null);
  const innerRingRef = useRef(null);
  const leftPlateRef = useRef(null);
  const rightPlateRef = useRef(null);

  const geometries = useMemo(() => {
    const plate = new THREE.BoxGeometry(1.56, 2.08, 0.03);
    const plateEdges = new THREE.EdgesGeometry(plate);
    const resumeLines = buildDocumentLinesGeometry([
      0.54, 1.08, 0.94, 1.12, 0.78, 1.02, 0.64,
    ]);
    const jdLines = buildDocumentLinesGeometry([
      0.66, 0.96, 1.1, 0.84, 1.04, 0.72, 0.92,
    ]);

    const bridgeLeft = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-2.32, 0.28, -0.55),
      new THREE.Vector3(-1.32, 0.12, -1.05),
      new THREE.Vector3(-2.32, -0.22, -0.55),
      new THREE.Vector3(-1.32, -0.1, -1.05),
    ]);
    const bridgeRight = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(2.32, 0.28, -0.55),
      new THREE.Vector3(1.32, 0.12, -1.05),
      new THREE.Vector3(2.32, -0.22, -0.55),
      new THREE.Vector3(1.32, -0.1, -1.05),
    ]);

    const coreOuter = new THREE.OctahedronGeometry(0.92, 0);
    const coreOuterEdges = new THREE.EdgesGeometry(coreOuter);
    const coreInner = new THREE.OctahedronGeometry(0.46, 0);
    const coreInnerEdges = new THREE.EdgesGeometry(coreInner);

    const outerRing = new THREE.TorusGeometry(2.18, 0.0065, 10, 128);
    const innerRing = new THREE.TorusGeometry(1.58, 0.005, 10, 112);

    return {
      plate,
      plateEdges,
      resumeLines,
      jdLines,
      bridgeLeft,
      bridgeRight,
      coreOuter,
      coreOuterEdges,
      coreInner,
      coreInnerEdges,
      outerRing,
      innerRing,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  const plateFill = lightMode ? "#94a3b8" : "#93b4ff";
  const plateEdgeColor = lightMode ? "#475569" : "#6b85c9";
  const lineColor = lightMode ? "#3b5bdb" : "#7fa0ff";
  const bridgeColor = lightMode ? "#64748b" : "#5b7cfa";
  const coreEdgeColor = lightMode ? "#334155" : "#89a5ff";
  const innerCoreEdgeColor = lightMode ? "#b45309" : "#f0b464";
  const outerRingColor = lightMode ? "#475569" : "#64748b";
  const innerRingColor = lightMode ? "#3b5bdb" : "#5b7cfa";

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        px * 0.2 + Math.sin(t * 0.22) * 0.05,
        0.045
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -py * 0.1 + Math.cos(t * 0.18) * 0.03,
        0.045
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.22;
      coreRef.current.rotation.x = Math.sin(t * 0.32) * 0.2;
      coreRef.current.position.y = 0.08 + Math.sin(t * 0.55) * 0.06;
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= delta * 0.08;
      outerRingRef.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.22) * 0.05;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += delta * 0.11;
      innerRingRef.current.rotation.y = -0.35 + Math.cos(t * 0.26) * 0.08;
    }

    if (leftPlateRef.current) {
      leftPlateRef.current.position.y = 0.04 + Math.sin(t * 0.58) * 0.07;
      leftPlateRef.current.rotation.y = 0.42 + Math.sin(t * 0.35) * 0.03;
    }

    if (rightPlateRef.current) {
      rightPlateRef.current.position.y = 0.04 + Math.cos(t * 0.58) * 0.07;
      rightPlateRef.current.rotation.y = -0.42 - Math.sin(t * 0.35) * 0.03;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Desktop-only flanking glass sheets so the center headline reads cleanly */}
      {!isMobile && (
        <>
          {/* Left Glass Sheet — Resume */}
          <group
            ref={leftPlateRef}
            position={[-3.28, 0.04, -0.55]}
            rotation={[0.04, 0.42, 0.03]}
          >
            <mesh geometry={geometries.plate}>
              <meshPhysicalMaterial
                color={plateFill}
                roughness={0.35}
                metalness={0.1}
                transparent
                opacity={lightMode ? 0.055 : 0.045}
                depthWrite={false}
              />
            </mesh>
            <lineSegments geometry={geometries.plateEdges}>
              <lineBasicMaterial
                color={plateEdgeColor}
                transparent
                opacity={lightMode ? 0.36 : 0.38}
              />
            </lineSegments>
            <lineSegments geometry={geometries.resumeLines}>
              <lineBasicMaterial
                color={lineColor}
                transparent
                opacity={lightMode ? 0.28 : 0.32}
              />
            </lineSegments>
          </group>

          {/* Right Glass Sheet — Job Brief */}
          <group
            ref={rightPlateRef}
            position={[3.28, 0.04, -0.55]}
            rotation={[-0.04, -0.42, -0.03]}
          >
            <mesh geometry={geometries.plate}>
              <meshPhysicalMaterial
                color={plateFill}
                roughness={0.35}
                metalness={0.1}
                transparent
                opacity={lightMode ? 0.055 : 0.045}
                depthWrite={false}
              />
            </mesh>
            <lineSegments geometry={geometries.plateEdges}>
              <lineBasicMaterial
                color={plateEdgeColor}
                transparent
                opacity={lightMode ? 0.36 : 0.38}
              />
            </lineSegments>
            <lineSegments geometry={geometries.jdLines}>
              <lineBasicMaterial
                color={lineColor}
                transparent
                opacity={lightMode ? 0.28 : 0.32}
              />
            </lineSegments>
          </group>

          {/* Hairline alignment rays connecting plates to the orbital field */}
          <lineSegments geometry={geometries.bridgeLeft}>
            <lineBasicMaterial
              color={bridgeColor}
              transparent
              opacity={lightMode ? 0.18 : 0.2}
            />
          </lineSegments>
          <lineSegments geometry={geometries.bridgeRight}>
            <lineBasicMaterial
              color={bridgeColor}
              transparent
              opacity={lightMode ? 0.18 : 0.2}
            />
          </lineSegments>
        </>
      )}

      {/* Whisper-light nested wireframe alignment prism centered behind copy */}
      <group ref={coreRef} position={[0, 0.08, -1.25]}>
        <mesh geometry={geometries.coreOuter}>
          <meshBasicMaterial
            color={plateFill}
            transparent
            opacity={lightMode ? 0.025 : 0.025}
            depthWrite={false}
          />
        </mesh>
        <lineSegments geometry={geometries.coreOuterEdges}>
          <lineBasicMaterial
            color={coreEdgeColor}
            transparent
            opacity={lightMode ? 0.2 : 0.22}
          />
        </lineSegments>
        <lineSegments geometry={geometries.coreInnerEdges}>
          <lineBasicMaterial
            color={innerCoreEdgeColor}
            transparent
            opacity={lightMode ? 0.32 : 0.34}
          />
        </lineSegments>
      </group>

      {/* Precision dual orbital gyroscope rings */}
      <mesh
        ref={outerRingRef}
        geometry={geometries.outerRing}
        position={[0, 0.06, -1.25]}
        rotation={[Math.PI * 0.36, 0.18, 0]}
      >
        <meshBasicMaterial
          color={outerRingColor}
          transparent
          opacity={lightMode ? 0.24 : 0.28}
        />
      </mesh>
      <mesh
        ref={innerRingRef}
        geometry={geometries.innerRing}
        position={[0, 0.06, -1.25]}
        rotation={[Math.PI * 0.44, -0.35, 0.2]}
      >
        <meshBasicMaterial
          color={innerRingColor}
          transparent
          opacity={lightMode ? 0.22 : 0.26}
        />
      </mesh>
    </group>
  );
}

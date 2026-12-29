import { Component, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const resumeVertexShader = /* glsl */ `
  uniform float uScan;
  uniform float uAlign;
  varying vec2 vUv;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    vec3 pos = position;
    float curl = (1.0 - uAlign) * 0.08;
    pos.z += sin(uv.x * 3.14159265) * cos(uv.y * 3.14159265 * 0.65) * curl;

    float beamY = 1.0 - uScan;
    float dist = abs(uv.y - beamY);
    float band = smoothstep(0.11, 0.0, dist) * step(0.01, uScan) * step(uScan, 0.99);
    pos.z += band * 0.045;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const resumeFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uScan;
  uniform float uAlign;
  uniform float uFade;
  uniform float uWarm;
  uniform float uLightMode;
  varying vec2 vUv;
  varying vec3 vNormal;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float lineBar(vec2 uv, float y, float h, float x0, float x1) {
    float inY = smoothstep(y - h, y - h * 0.35, uv.y) * (1.0 - smoothstep(y + h * 0.35, y + h, uv.y));
    float inX = smoothstep(x0, x0 + 0.012, uv.x) * (1.0 - smoothstep(x1 - 0.012, x1, uv.x));
    return inY * inX;
  }

  void main() {
    vec2 uv = vUv;
    float grain = (hash(uv * 320.0 + uTime * 0.02) - 0.5) * 0.035;

    vec3 darkBase = vec3(0.055, 0.068, 0.11);
    vec3 lightBase = vec3(1.0, 0.996, 0.99);
    vec3 baseCol = mix(darkBase, lightBase, uLightMode);

    float light = 0.55 + 0.45 * clamp(dot(vNormal, normalize(vec3(-0.6, 0.45, 0.9))), 0.0, 1.0);
    baseCol *= mix(light, 0.96 + light * 0.04, uLightMode);
    baseCol += grain * mix(1.0, 0.35, uLightMode);

    float lines = 0.0;
    float matchLines = 0.0;

    lines += lineBar(uv, 0.88, 0.018, 0.12, 0.52);
    lines += lineBar(uv, 0.835, 0.008, 0.12, 0.72);

    matchLines += lineBar(uv, 0.73, 0.008, 0.12, 0.84);
    lines      += lineBar(uv, 0.67, 0.007, 0.12, 0.66);
    matchLines += lineBar(uv, 0.61, 0.008, 0.12, 0.80);
    lines      += lineBar(uv, 0.54, 0.007, 0.12, 0.58);
    matchLines += lineBar(uv, 0.48, 0.008, 0.12, 0.86);
    lines      += lineBar(uv, 0.41, 0.007, 0.12, 0.48);
    matchLines += lineBar(uv, 0.34, 0.008, 0.12, 0.78);
    lines      += lineBar(uv, 0.27, 0.007, 0.12, 0.62);
    lines      += lineBar(uv, 0.20, 0.007, 0.12, 0.70);
    matchLines += lineBar(uv, 0.13, 0.008, 0.12, 0.54);

    vec3 lineColor = mix(vec3(0.76, 0.80, 0.90), vec3(0.18, 0.21, 0.28), uLightMode);
    vec3 cobalt = vec3(0.24, 0.42, 1.0);
    vec3 amber = vec3(1.0, 0.706, 0.36); // #FFB45C
    vec3 accent = mix(cobalt, amber, uWarm);

    float beamY = 1.0 - uScan;
    float scanned = smoothstep(beamY - 0.015, beamY + 0.025, uv.y) * step(0.01, uScan);
    float beamGlow = exp(-pow((uv.y - beamY) * 18.0, 2.0)) * step(0.01, uScan) * step(uScan, 0.99);

    float dimFactor = mix(1.0, 0.34, scanned * (1.0 - uWarm));
    baseCol = mix(baseCol, lineColor, clamp(lines * 0.52 * dimFactor, 0.0, 1.0));

    vec3 matchCol = mix(lineColor * 0.85, accent * 1.28 + vec3(0.18, 0.2, 0.24), max(scanned, uWarm));
    float matchAlpha = clamp(matchLines * mix(0.62, 0.95, max(scanned, uWarm)), 0.0, 1.0);
    baseCol = mix(baseCol, matchCol, matchAlpha);

    baseCol += accent * beamGlow * mix(0.75, 0.35, uLightMode);

    float edgeDist = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    float border = 1.0 - smoothstep(0.0, 0.012, edgeDist);
    float perim = (uv.x + (1.0 - uv.y)) * 0.5;
    float edgeTrace = smoothstep(uReveal + 0.08, uReveal - 0.02, perim);

    vec3 edgeColor = mix(accent, vec3(0.85, 0.9, 1.0), 0.22);
    baseCol += edgeColor * border * edgeTrace * mix(0.95, 0.55, uLightMode);

    float alpha = mix(0.08, 0.98, smoothstep(0.0, 0.65, uReveal)) * uFade;
    gl_FragColor = vec4(baseCol, alpha);
  }
`;

const jdFragmentShader = /* glsl */ `
  uniform float uAlign;
  uniform float uFade;
  uniform float uLightMode;
  varying vec2 vUv;

  float lineBar(vec2 uv, float y, float h, float x0, float x1) {
    float inY = smoothstep(y - h, y - h * 0.35, uv.y) * (1.0 - smoothstep(y + h * 0.35, y + h, uv.y));
    float inX = smoothstep(x0, x0 + 0.012, uv.x) * (1.0 - smoothstep(x1 - 0.012, x1, uv.x));
    return inY * inX;
  }

  void main() {
    vec2 uv = vUv;
    vec3 baseCol = mix(vec3(0.04, 0.06, 0.13), vec3(0.91, 0.93, 0.99), uLightMode);
    vec3 cobalt = vec3(0.24, 0.42, 1.0);

    float lines = 0.0;
    lines += lineBar(uv, 0.84, 0.014, 0.12, 0.58);
    lines += lineBar(uv, 0.72, 0.007, 0.12, 0.82);
    lines += lineBar(uv, 0.64, 0.007, 0.12, 0.74);
    lines += lineBar(uv, 0.56, 0.007, 0.12, 0.86);
    lines += lineBar(uv, 0.48, 0.007, 0.12, 0.68);
    lines += lineBar(uv, 0.39, 0.007, 0.12, 0.80);

    baseCol = mix(baseCol, mix(cobalt * 0.9, cobalt * 0.65, uLightMode), lines * 0.45);
    float edgeDist = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    float border = 1.0 - smoothstep(0.0, 0.01, edgeDist);
    baseCol += cobalt * border * 0.55;

    float alpha = smoothstep(0.05, 0.55, uAlign) * mix(0.86, 0.9, uLightMode) * uFade;
    gl_FragColor = vec4(baseCol, alpha);
  }
`;

// Deterministic pseudo-random helper for particle ring (pure, no Math.random in render)
function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const PARTICLE_COUNT = 240;

function ScoreParticles({ sceneStateRef, lightMode }) {
  const pointsRef = useRef(null);
  const matRef = useRef(null);

  const { geometry, sheetPositions, ringPositions } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const current = new Float32Array(PARTICLE_COUNT * 3);
    const sheetPos = new Float32Array(PARTICLE_COUNT * 3);
    const ringPos = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Sheet starting grid
      const sx = (seeded(i * 3) - 0.5) * 2.1;
      const sy = (seeded(i * 3 + 1) - 0.5) * 2.8;
      const sz = (seeded(i * 3 + 2) - 0.5) * 0.25;
      sheetPos[i * 3] = sx;
      sheetPos[i * 3 + 1] = sy;
      sheetPos[i * 3 + 2] = sz;
      current[i * 3] = sx;
      current[i * 3 + 1] = sy;
      current[i * 3 + 2] = sz;

      // Coalesced match ring (88% arc = 0.88 * 2*PI)
      const angle = (i / PARTICLE_COUNT) * Math.PI * 2 * 0.88 + Math.PI * 0.5;
      const r = 1.65 + (seeded(i * 7) - 0.5) * 0.16;
      ringPos[i * 3] = Math.cos(angle) * r;
      ringPos[i * 3 + 1] = Math.sin(angle) * r;
      ringPos[i * 3 + 2] = (seeded(i * 11) - 0.5) * 0.18;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(current, 3));
    return { geometry: geo, sheetPositions: sheetPos, ringPositions: ringPos };
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((frameState) => {
    const pts = pointsRef.current;
    const mat = matRef.current;
    if (!pts || !mat) return;

    const scoreProgress = sceneStateRef.current.score || 0;
    const posAttr = pts.geometry.attributes.position;
    const arr = posAttr.array;

    for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
      arr[i] = THREE.MathUtils.lerp(sheetPositions[i], ringPositions[i], scoreProgress);
    }
    posAttr.needsUpdate = true;

    pts.rotation.z = frameState.clock.elapsedTime * 0.08 * scoreProgress;
    mat.opacity = THREE.MathUtils.lerp(mat.opacity, scoreProgress > 0.02 ? (scoreProgress < 0.98 ? 0.9 : 0) : 0, 0.12);
    mat.color.set(lightMode ? "#2A56E6" : "#3D6BFF");
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        ref={matRef}
        size={0.055}
        transparent
        opacity={0}
        color="#3D6BFF"
        depthWrite={false}
      />
    </points>
  );
}

function SheetRig({ sceneStateRef, lightMode }) {
  const resumeRef = useRef(null);
  const jdRef = useRef(null);
  const resumeMatRef = useRef(null);
  const jdMatRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const resumeUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uScan: { value: 0 },
      uAlign: { value: 0 },
      uFade: { value: 1 },
      uWarm: { value: 0 },
      uLightMode: { value: 0 },
    }),
    []
  );

  const jdUniforms = useMemo(
    () => ({
      uAlign: { value: 0 },
      uFade: { value: 1 },
      uLightMode: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    const onMove = (event) => {
      pointerRef.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((frameState, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const state = sceneStateRef.current;
    const rMat = resumeMatRef.current;
    const jMat = jdMatRef.current;
    if (!rMat || !jMat) return;

    const rU = rMat.uniforms;
    const jU = jMat.uniforms;

    rU.uTime.value += delta;
    rU.uReveal.value = THREE.MathUtils.lerp(rU.uReveal.value, state.reveal, 0.085);
    rU.uAlign.value = THREE.MathUtils.lerp(rU.uAlign.value, state.align, 0.09);
    rU.uScan.value = THREE.MathUtils.lerp(rU.uScan.value, state.scan, 0.11);
    rU.uWarm.value = THREE.MathUtils.lerp(rU.uWarm.value, state.ready || 0, 0.07);
    rU.uLightMode.value = THREE.MathUtils.lerp(rU.uLightMode.value, lightMode ? 1 : 0, 0.1);

    // Fade sheet out during Score/Questions/Product/Manifesto, return in Ready (Scene 9)
    const targetFade = Math.max(1 - (state.score || 0) * 1.15, state.ready || 0);
    rU.uFade.value = THREE.MathUtils.lerp(rU.uFade.value, THREE.MathUtils.clamp(targetFade, 0, 1), 0.1);

    jU.uAlign.value = rU.uAlign.value;
    jU.uLightMode.value = rU.uLightMode.value;
    jU.uFade.value = THREE.MathUtils.lerp(jU.uFade.value, Math.max(0, 1 - (state.score || 0) * 1.4), 0.1);

    const align = rU.uAlign.value;
    const scan = rU.uScan.value;
    const ready = rU.uWarm.value;
    const cam = frameState.camera;

    const targetZ = THREE.MathUtils.lerp(5.8, 4.45, align * (1 - ready));
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, targetZ, 0.08);
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, pointerRef.current.x * 0.24 * (1 - align * 0.65), 0.06);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, -pointerRef.current.y * 0.16 * (1 - align * 0.65), 0.06);
    cam.lookAt(0, 0, 0);

    if (resumeRef.current) {
      const targetX = ready > 0.1 ? THREE.MathUtils.lerp(0.16, 1.55, ready) : THREE.MathUtils.lerp(1.45, 0.16, align);
      const floatY = Math.sin(rU.uTime.value * 0.9) * 0.06 * (1 - align * 0.5);
      resumeRef.current.position.x = THREE.MathUtils.lerp(resumeRef.current.position.x, targetX, 0.08);
      resumeRef.current.position.y = THREE.MathUtils.lerp(resumeRef.current.position.y, floatY, 0.08);

      const tiltX = -pointerRef.current.y * 0.11 * (1 - align * 0.6) - scan * 0.05 * (1 - ready);
      const tiltY = -0.26 + pointerRef.current.x * 0.16 * (1 - align * 0.6) + align * 0.22 * (1 - ready);
      resumeRef.current.rotation.x = THREE.MathUtils.lerp(resumeRef.current.rotation.x, tiltX, 0.07);
      resumeRef.current.rotation.y = THREE.MathUtils.lerp(resumeRef.current.rotation.y, tiltY, 0.07);
      resumeRef.current.rotation.z = THREE.MathUtils.lerp(
        resumeRef.current.rotation.z,
        THREE.MathUtils.lerp(-0.04, 0, align),
        0.08
      );
    }

    if (jdRef.current) {
      const jdX = THREE.MathUtils.lerp(-2.2, -0.28, align);
      const jdY = THREE.MathUtils.lerp(-0.35, -0.14, align);
      const jdZ = THREE.MathUtils.lerp(-1.4, -0.22, align);
      jdRef.current.position.set(jdX, jdY, jdZ);
      jdRef.current.rotation.y = THREE.MathUtils.lerp(0.28, -0.04, align);
      jdRef.current.rotation.z = THREE.MathUtils.lerp(0.08, -0.015, align);
    }
  });

  return (
    <group>
      <mesh ref={jdRef} position={[-2.2, -0.35, -1.4]}>
        <planeGeometry args={[2.55, 3.35, 16, 16]} />
        <shaderMaterial
          ref={jdMatRef}
          transparent
          depthWrite={false}
          uniforms={jdUniforms}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={jdFragmentShader}
        />
      </mesh>

      <mesh ref={resumeRef} position={[1.45, 0, 0]}>
        <planeGeometry args={[2.55, 3.35, 36, 48]} />
        <shaderMaterial
          ref={resumeMatRef}
          transparent
          uniforms={resumeUniforms}
          vertexShader={resumeVertexShader}
          fragmentShader={resumeFragmentShader}
        />
      </mesh>

      <ScoreParticles sceneStateRef={sceneStateRef} lightMode={lightMode} />
    </group>
  );
}

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <div className="stage-poster" aria-hidden="true" />;
    }
    return this.props.children;
  }
}

export default function ResumeSheetCanvas({ sceneStateRef, lightMode = false }) {
  return (
    <CanvasErrorBoundary>
      <div className="stage-canvas" aria-hidden="true">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5.8], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <SheetRig sceneStateRef={sceneStateRef} lightMode={lightMode} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}

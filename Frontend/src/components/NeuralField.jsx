import { useEffect, useRef, useState } from "react";
import "./neuralField.scss";

/**
 * Lightweight, lazy-loaded Three.js Orbital Intelligence Core + Neural Constellation.
 * Falls back to a CSS aurora aura if WebGL is unavailable or reduced motion is preferred.
 */
export default function NeuralField({ className = "" }) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(
    () =>
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || fallback) return;

    let animationId = 0;
    let renderer;
    let scene;
    let camera;
    let pointsGeometry;
    let pointsMaterial;
    let linesGeometry;
    let linesMaterial;
    let coreGeometry;
    let coreMaterial;
    let ringGeometry;
    let ringMaterial;
    let disposed = false;
    let pointerX = 0;
    let pointerY = 0;

    const init = async () => {
      try {
        const THREE = await import("three");
        if (disposed || !container) return;

        const width = container.clientWidth || 600;
        const height = container.clientHeight || 400;

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        container.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.z = 14;

        // Inner faceted geometric intelligence core (offset slightly right on wide screens)
        coreGeometry = new THREE.IcosahedronGeometry(2.4, 1);
        coreMaterial = new THREE.MeshBasicMaterial({
          color: 0xa1a1aa,
          wireframe: true,
          transparent: true,
          opacity: 0.12,
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        core.position.set(width >= 768 ? 3.2 : 0, 0, -1.5);
        scene.add(core);

        // Orbital torus halo
        ringGeometry = new THREE.TorusGeometry(3.5, 0.014, 12, 72);
        ringMaterial = new THREE.MeshBasicMaterial({
          color: 0xd4d4d8,
          transparent: true,
          opacity: 0.12,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.copy(core.position);
        ring.rotation.x = Math.PI / 2.6;
        ring.rotation.y = Math.PI / 6;
        scene.add(ring);

        // Interconnected neural constellation
        const nodeCount = width < 640 ? 26 : 46;
        const positions = new Float32Array(nodeCount * 3);
        const velocities = [];

        for (let i = 0; i < nodeCount; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 17;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 9.5;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
          velocities.push({
            x: (Math.random() - 0.5) * 0.007,
            y: (Math.random() - 0.5) * 0.007,
            z: (Math.random() - 0.5) * 0.004,
          });
        }

        pointsGeometry = new THREE.BufferGeometry();
        pointsGeometry.setAttribute(
          "position",
          new THREE.BufferAttribute(positions, 3)
        );

        pointsMaterial = new THREE.PointsMaterial({
          color: 0xe4e4e7,
          size: 0.09,
          transparent: true,
          opacity: 0.45,
        });

        const points = new THREE.Points(pointsGeometry, pointsMaterial);
        scene.add(points);

        const maxConnections = nodeCount * nodeCount;
        const linePositions = new Float32Array(maxConnections * 6);
        linesGeometry = new THREE.BufferGeometry();
        linesGeometry.setAttribute(
          "position",
          new THREE.BufferAttribute(linePositions, 3)
        );

        linesMaterial = new THREE.LineBasicMaterial({
          color: 0x71717a,
          transparent: true,
          opacity: 0.12,
        });

        const lines = new THREE.LineSegments(linesGeometry, linesMaterial);
        scene.add(lines);

        const handleResize = () => {
          if (!container || !renderer || !camera) return;
          const w = container.clientWidth || 600;
          const h = container.clientHeight || 400;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          const xOffset = w >= 768 ? 3.2 : 0;
          core.position.x = xOffset;
          ring.position.x = xOffset;
        };

        const handlePointerMove = (event) => {
          pointerX = (event.clientX / window.innerWidth - 0.5) * 0.75;
          pointerY = (event.clientY / window.innerHeight - 0.5) * 0.45;
        };

        window.addEventListener("resize", handleResize);
        window.addEventListener("pointermove", handlePointerMove, { passive: true });

        const animate = () => {
          if (disposed) return;
          animationId = requestAnimationFrame(animate);
          if (document.hidden) return;

          camera.position.x += (pointerX - camera.position.x) * 0.025;
          camera.position.y += (-pointerY - camera.position.y) * 0.025;
          camera.lookAt(0, 0, 0);

          core.rotation.y += 0.0022;
          core.rotation.x += 0.0011;
          ring.rotation.z -= 0.0016;

          const posAttr = pointsGeometry.attributes.position;
          const arr = posAttr.array;

          for (let i = 0; i < nodeCount; i++) {
            arr[i * 3] += velocities[i].x;
            arr[i * 3 + 1] += velocities[i].y;
            arr[i * 3 + 2] += velocities[i].z;

            if (Math.abs(arr[i * 3]) > 8.5) velocities[i].x *= -1;
            if (Math.abs(arr[i * 3 + 1]) > 4.75) velocities[i].y *= -1;
            if (Math.abs(arr[i * 3 + 2]) > 3) velocities[i].z *= -1;
          }
          posAttr.needsUpdate = true;

          let vertexIndex = 0;
          const threshold = 3.5;
          for (let i = 0; i < nodeCount; i++) {
            for (let j = i + 1; j < nodeCount; j++) {
              const dx = arr[i * 3] - arr[j * 3];
              const dy = arr[i * 3 + 1] - arr[j * 3 + 1];
              const dz = arr[i * 3 + 2] - arr[j * 3 + 2];
              const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

              if (dist < threshold) {
                linePositions[vertexIndex++] = arr[i * 3];
                linePositions[vertexIndex++] = arr[i * 3 + 1];
                linePositions[vertexIndex++] = arr[i * 3 + 2];
                linePositions[vertexIndex++] = arr[j * 3];
                linePositions[vertexIndex++] = arr[j * 3 + 1];
                linePositions[vertexIndex++] = arr[j * 3 + 2];
              }
            }
          }

          linesGeometry.setDrawRange(0, vertexIndex / 3);
          linesGeometry.attributes.position.needsUpdate = true;

          points.rotation.y += 0.0005;
          lines.rotation.y += 0.0005;

          renderer.render(scene, camera);
        };

        animate();

        return () => {
          window.removeEventListener("resize", handleResize);
          window.removeEventListener("pointermove", handlePointerMove);
        };
      } catch {
        setFallback(true);
      }
    };

    let cleanupResize;
    init().then((fn) => {
      cleanupResize = fn;
    });

    return () => {
      disposed = true;
      if (animationId) cancelAnimationFrame(animationId);
      if (cleanupResize) cleanupResize();
      coreGeometry?.dispose();
      coreMaterial?.dispose();
      ringGeometry?.dispose();
      ringMaterial?.dispose();
      pointsGeometry?.dispose();
      pointsMaterial?.dispose();
      linesGeometry?.dispose();
      linesMaterial?.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
    };
  }, [fallback]);

  return (
    <div
      ref={containerRef}
      className={`neural-field ${fallback ? "neural-field--fallback" : ""} ${className}`}
      aria-hidden="true"
    />
  );
}

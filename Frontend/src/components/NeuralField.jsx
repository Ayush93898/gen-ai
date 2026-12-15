import { useEffect, useRef, useState } from "react";
import "./neuralField.scss";

/**
 * Lightweight, lazy-loaded Three.js neural network field for hero backgrounds.
 * Falls back to a subtle CSS radial aura if WebGL is unavailable or reduced motion is preferred.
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
    let disposed = false;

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

        const nodeCount = width < 640 ? 28 : 44;
        const positions = new Float32Array(nodeCount * 3);
        const velocities = [];

        for (let i = 0; i < nodeCount; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 16;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
          velocities.push({
            x: (Math.random() - 0.5) * 0.008,
            y: (Math.random() - 0.5) * 0.008,
            z: (Math.random() - 0.5) * 0.005,
          });
        }

        pointsGeometry = new THREE.BufferGeometry();
        pointsGeometry.setAttribute(
          "position",
          new THREE.BufferAttribute(positions, 3)
        );

        pointsMaterial = new THREE.PointsMaterial({
          color: 0x8b5cf6,
          size: 0.14,
          transparent: true,
          opacity: 0.85,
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
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.16,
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
        };

        window.addEventListener("resize", handleResize);

        const animate = () => {
          if (disposed) return;
          animationId = requestAnimationFrame(animate);

          const posAttr = pointsGeometry.attributes.position;
          const arr = posAttr.array;

          for (let i = 0; i < nodeCount; i++) {
            arr[i * 3] += velocities[i].x;
            arr[i * 3 + 1] += velocities[i].y;
            arr[i * 3 + 2] += velocities[i].z;

            if (Math.abs(arr[i * 3]) > 8) velocities[i].x *= -1;
            if (Math.abs(arr[i * 3 + 1]) > 4.5) velocities[i].y *= -1;
            if (Math.abs(arr[i * 3 + 2]) > 3) velocities[i].z *= -1;
          }
          posAttr.needsUpdate = true;

          let vertexIndex = 0;
          const threshold = 3.4;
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

          points.rotation.y += 0.0006;
          lines.rotation.y += 0.0006;

          renderer.render(scene, camera);
        };

        animate();

        return () => {
          window.removeEventListener("resize", handleResize);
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
      pointsGeometry?.dispose();
      pointsMaterial?.dispose();
      linesGeometry?.dispose();
      linesMaterial?.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`neural-field ${fallback ? "neural-field--fallback" : ""} ${className}`}
      aria-hidden="true"
    />
  );
}

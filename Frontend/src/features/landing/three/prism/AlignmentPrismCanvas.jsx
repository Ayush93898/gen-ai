import { Component, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import PrismLighting from "./PrismLighting";
import PrismGeometry from "./PrismGeometry";
import DustField from "./DustField";

class PrismErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

/**
 * Lazy-loaded, DPR-capped, offscreen-paused React Three Fiber stage hosting
 * the PrepWise Alignment Prism sculpture. Falls back cleanly under
 * `prefers-reduced-motion` or WebGL errors.
 */
export default function AlignmentPrismCanvas({ lightMode = false }) {
  const hostRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [inView, setInView] = useState(true);
  const [isMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );
  const [reducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isMobile || reducedMotion) return undefined;
    const onMove = (event) => {
      pointerRef.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [isMobile, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <PrismErrorBoundary>
      <div className="lp-prism-stage" ref={hostRef} aria-hidden="true">
        <Canvas
          dpr={[1, 1.5]}
          frameloop={inView ? "always" : "never"}
          camera={{ position: [0, 0, isMobile ? 6.0 : 5.6], fov: 40 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <PrismLighting lightMode={lightMode} />
          <PrismGeometry
            pointerRef={pointerRef}
            lightMode={lightMode}
            isMobile={isMobile}
          />
          <DustField count={isMobile ? 38 : 84} lightMode={lightMode} />
        </Canvas>
      </div>
    </PrismErrorBoundary>
  );
}

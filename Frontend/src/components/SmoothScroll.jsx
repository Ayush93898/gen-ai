import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Provides smooth Lenis scrolling synced to GSAP ScrollTrigger across
 * every route in PrepWise. Respects `prefers-reduced-motion` and cleans up safely.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 3.2),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const refresh = () => ScrollTrigger.refresh();
    const rafId = requestAnimationFrame(refresh);
    document.fonts?.ready?.then(refresh);

    return () => {
      cancelAnimationFrame(rafId);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  return null;
}

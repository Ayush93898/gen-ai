import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Orchestrates entrance choreography, ScrollTrigger section reveals,
 * and optional scroll-linked progress bars using `gsap.context()` for safe
 * React 19 Strict Mode cleanup and `prefers-reduced-motion` support.
 */
export function usePageReveal(containerRef, deps = []) {
  useEffect(() => {
    const el = containerRef?.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const heroTargets = el.querySelectorAll('[data-animate="reveal"]');
      if (heroTargets.length > 0) {
        gsap.fromTo(
          heroTargets,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.06,
            ease: "power4.out",
            clearProps: "transform,opacity",
          }
        );
      }

      const progressBar = el.querySelector('[data-animate="scroll-progress"]');
      if (progressBar) {
        gsap.fromTo(
          progressBar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.15,
            },
          }
        );
      }

      const scrollTargets = el.querySelectorAll('[data-animate="scroll"]');
      scrollTargets.forEach((node) => {
        gsap.fromTo(
          node,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: node,
              start: "top 86%",
              once: true,
            },
          }
        );
      });
    }, el);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

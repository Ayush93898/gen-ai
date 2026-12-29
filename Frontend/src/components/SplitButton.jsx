import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

/**
 * Signature architectural split CTA button:
 * sharp rectilinear label box paired with a tangent circular arrow.
 * Adds subtle desktop-only magnetic drift on the circle without blocking clicks.
 */
export default function SplitButton({
  to,
  href,
  type = "button",
  onClick,
  disabled = false,
  loading = false,
  variant = "default",
  className = "",
  children,
  ...rest
}) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const classes = `fw-cta${variant !== "default" ? ` fw-cta--${variant}` : ""}${className ? ` ${className}` : ""}`;

  const handleMove = (e) => {
    if (disabled || loading) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia?.("(pointer: coarse)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.08;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
    setOffset({
      x: Math.max(-5, Math.min(5, dx)),
      y: Math.max(-3, Math.min(3, dy)),
    });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  const inner = (
    <>
      <span className="fw-cta__label">
        {loading && <span className="button-spinner" aria-hidden="true" />}
        {children}
      </span>
      <span
        className="fw-cta__circle"
        aria-hidden="true"
        style={
          offset.x || offset.y
            ? { transform: `translate(${offset.x}px, ${offset.y}px)` }
            : undefined
        }
      >
        <ArrowRight size={15} strokeWidth={1.8} />
      </span>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className={classes}
        onClick={onClick}
        onPointerMove={handleMove}
        onPointerLeave={reset}
        {...rest}
      >
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        onClick={onClick}
        onPointerMove={handleMove}
        onPointerLeave={reset}
        {...rest}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      {...rest}
    >
      {inner}
    </button>
  );
}

"use client";

import { motion, type Variants } from "framer-motion";
import { ARCS, FINGERS, PALM, LOGO_VIEWBOX, LOGO_BG } from "./logoGeometry";

interface AnimatedLogoProps {
  size?: number;
  className?: string;
}

const arcDraw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: (i: number) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { delay: 0.25 + i * 0.28, duration: 1.15, ease: "easeInOut" },
      opacity: { delay: 0.25 + i * 0.28, duration: 0.35 },
    },
  }),
};

const handReveal: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.92 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: 1.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

/**
 * Animated SignBridge logo for the hero. The ear arcs draw themselves on,
 * the hand rises into place, and faint copies of the outer arc radiate
 * outward forever like sound waves. Glow + wave motion live in globals.css.
 */
export default function AnimatedLogo({ size = 168, className }: AnimatedLogoProps) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox={`0 0 ${LOGO_VIEWBOX} ${LOGO_VIEWBOX}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="SignBridge"
      className={`logo-glow ${className ?? ""}`}
      initial="hidden"
      animate="show"
    >
      <title>SignBridge</title>

      <rect width={LOGO_VIEWBOX} height={LOGO_VIEWBOX} rx={120} fill={LOGO_BG} />

      {/* Radiating sound waves (continuous, CSS-driven) */}
      <g className="logo-emit-group" stroke="#e0a185" fill="none" strokeLinecap="round">
        <path className="logo-emit logo-emit-1" d={ARCS[0].d} strokeWidth={10} />
        <path className="logo-emit logo-emit-2" d={ARCS[0].d} strokeWidth={10} />
      </g>

      {/* Ear / sound-wave arcs that draw themselves on */}
      <g stroke="#ffffff" strokeLinecap="round" fill="none">
        {ARCS.map((arc, i) => (
          <motion.path
            key={i}
            d={arc.d}
            strokeWidth={arc.width}
            variants={arcDraw}
            custom={i}
          />
        ))}
      </g>

      {/* Raised signing hand */}
      <motion.g fill="#ffffff" variants={handReveal} style={{ transformOrigin: "50% 75%" }}>
        <rect x={PALM.x} y={PALM.y} width={PALM.w} height={PALM.h} rx={PALM.rx} />
        {FINGERS.map((f, i) => (
          <rect
            key={i}
            x={f.x}
            y={f.y}
            width={f.w}
            height={f.h}
            rx={f.rx}
            transform={`rotate(${f.rot} ${f.ox} ${f.oy})`}
          />
        ))}
      </motion.g>
    </motion.svg>
  );
}

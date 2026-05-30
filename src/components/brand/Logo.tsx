import { ARCS, FINGERS, PALM, LOGO_VIEWBOX, LOGO_BG } from "./logoGeometry";

interface LogoProps {
  size?: number;
  /** Draw the dark rounded-square background (logo lockup). Off = mark only. */
  withBackground?: boolean;
  /** Color of the mark (arcs + hand). Defaults to white. */
  markColor?: string;
  className?: string;
  title?: string;
}

/**
 * Static SignBridge logo. Pure SVG — crisp at any size, safe for SSR.
 * See logoGeometry.ts for the shared shape data.
 */
export default function Logo({
  size = 40,
  withBackground = true,
  markColor = "#ffffff",
  className,
  title = "SignBridge",
}: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${LOGO_VIEWBOX} ${LOGO_VIEWBOX}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={className}
    >
      {title ? <title>{title}</title> : null}

      {withBackground && (
        <rect width={LOGO_VIEWBOX} height={LOGO_VIEWBOX} rx={120} fill={LOGO_BG} />
      )}

      {/* Ear / sound-wave arcs */}
      <g stroke={markColor} strokeLinecap="round" fill="none">
        {ARCS.map((arc, i) => (
          <path key={i} d={arc.d} strokeWidth={arc.width} />
        ))}
      </g>

      {/* Raised signing hand */}
      <g fill={markColor}>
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
      </g>
    </svg>
  );
}

/** Vista AI-Human Factor logo: nucleus and three atoms in orbits (rotating around the nucleus)*/
export default function LogoVista({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      {/*Core (center) - motionless*/}
      <circle cx="16" cy="16" r="4" fill="currentColor" />
      {/*Orbits and atoms - rotation strictly around the center (16, 16) via SVG animateTransform*/}
      <g>
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 16 16"
          to="360 16 16"
          dur="12s"
          repeatCount="indefinite"
        />
        {/*Orbit 1 - horizontal, atom on the right*/}
        <ellipse cx="16" cy="16" rx="12" ry="5" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.9" />
        <circle cx="28" cy="16" r="2.5" fill="currentColor" />
        {/*Orbit 2 — 120°*/}
        <ellipse
          cx="16"
          cy="16"
          rx="12"
          ry="5"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="none"
          opacity="0.9"
          transform="rotate(120 16 16)"
        />
        <circle cx="10" cy="26" r="2.5" fill="currentColor" />
        {/*Orbit 3 — 240°*/}
        <ellipse
          cx="16"
          cy="16"
          rx="12"
          ry="5"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="none"
          opacity="0.9"
          transform="rotate(240 16 16)"
        />
        <circle cx="10" cy="6" r="2.5" fill="currentColor" />
      </g>
    </svg>
  );
}

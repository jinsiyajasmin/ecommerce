/** The nuvā logo, redrawn from the bottle label. Takes its colour from the text colour. */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="72 70 856 424" className={className} role="img" aria-label="nuvā" fill="none">
      <g stroke="currentColor" strokeWidth="43">
        <path d="M98.5 487V372c0-45 30-67.500 70-67.500s70 22.500 70 67.500v115" />
        <path d="M322 287v112c0 45 31 67.500 71 67.500s71-22.500 71-67.500V287" />
        <ellipse cx="816.500" cy="385.500" rx="70" ry="81" />
        <path d="M886.500 380v58c0 19 9 27 36 27" />
      </g>
      <path fill="currentColor" d="M511 287h48l56 137 56-137h48l-81 200h-46z" />
      <path fill="currentColor" d="M784 227h78q7 0 6 7l-2 11q-1 7-8 7h-73q-7 0-7-7l-1-11q0-7 7-7z" />
      <path fill="currentColor" fillRule="evenodd" d="M755 77c-86 24-140 86-105 171 95-4 135-82 105-171zM656 236c14-36 36-68 67-100-22 35-42 68-67 100z" />
    </svg>
  );
}

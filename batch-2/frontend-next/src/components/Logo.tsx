/** Original SECURY mark: a hexagonal shield whose inner path forms an "S" with a verification tick. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 2 28 9v14L16 30 4 23V9z" fill="#0b1624" stroke="#2660ab" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M21 11.2c-1.2-1.3-3-1.9-5-1.9-2.6 0-4.4 1.2-4.4 3.1 0 4.2 9.6 1.9 9.6 6.7 0 2-1.9 3.4-4.8 3.4-2.1 0-3.9-.7-5.1-2" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <circle cx="23.2" cy="9.6" r="1.7" fill="#e5a21a" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="logo" style={light ? { color: "#fff" } : undefined}>
      <LogoMark />
      <span className="word">SECURY</span>
    </span>
  );
}

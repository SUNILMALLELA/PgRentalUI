/** Reusable inline spinner. color defaults to white (for use inside dark buttons). */
export default function Spinner({ size = 15, color = "white", trackOpacity = 0.3 }) {
  return (
    <svg
      width={size} height={size}
      viewBox="0 0 16 16" fill="none"
      style={{ animation: "pgSpin 0.75s linear infinite", flexShrink: 0 }}
    >
      <circle cx="8" cy="8" r="6" stroke={color} strokeWidth="2" strokeOpacity={trackOpacity}/>
      <path d="M8 2a6 6 0 016 6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

export default function MeyarHorizon() {
  return (
    <div className="meyar-horizon">
      <svg
        className="meyar-horizon__svg"
        viewBox="0 0 1200 120"
        preserveAspectRatio="xMidYMin meet"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="meyarArcFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--emerald)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--emerald)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--emerald)" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="meyarBloom" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--emerald-2)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--emerald)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <path
          d="M0 110 Q600 30 1200 110"
          fill="none"
          stroke="url(#meyarArcFade)"
          strokeWidth="1.5"
        />
        <circle cx="600" cy="70" r="42" fill="url(#meyarBloom)" />
        <circle cx="600" cy="70" r="4" fill="var(--emerald-2)" />
      </svg>
    </div>
  );
}
// Artwork of the sign-up / sign-in panel. Everything uses design tokens, so it follows the theme.
// The pictures are plain SVG: they scale with the width they are given (the mascot is an <image> clipped to a circle).

/** "Join with us": two dashboards on soft circles, with the site mascot. */
export function JoinArt() {
  return (
    <svg viewBox="0 0 340 190" className="w-full" aria-hidden="true">
      <defs><clipPath id="join-mascot"><circle cx="294" cy="46" r="32" /></clipPath></defs>
      <ellipse cx="105" cy="168" rx="50" ry="5" className="fill-foreground/25" />
      <ellipse cx="255" cy="178" rx="62" ry="5" className="fill-foreground/25" />
      <circle cx="38" cy="38" r="22" className="fill-error" />
      <circle cx="100" cy="88" r="68" className="fill-surface/90" />
      <circle cx="255" cy="104" r="58" className="fill-surface/90" />
      <rect x="22" y="64" width="112" height="78" rx="6" className="fill-foreground/85" />
      {[76, 96, 116].map((y, i) => (
        <g key={y}>
          <rect x="32" y={y} width="14" height="14" rx="2" className={i === 1 ? "fill-primary" : "fill-surface"} />
          <rect x="54" y={y + 2} width="64" height="3" rx="1.5" className="fill-surface/70" />
          <rect x="54" y={y + 9} width="44" height="3" rx="1.5" className="fill-surface/40" />
        </g>
      ))}
      <rect x="196" y="112" width="100" height="62" rx="6" className="fill-foreground/85" />
      <circle cx="228" cy="143" r="15" className="fill-none stroke-surface" strokeWidth="7" />
      <circle cx="228" cy="143" r="15" className="fill-none stroke-primary" strokeWidth="7" strokeDasharray="52 100" transform="rotate(-90 228 143)" />
      {[0, 1, 2].map((i) => <rect key={i} x={254 + i * 12} y={150 - (i + 1) * 9} width="8" height={(i + 1) * 9 + 6} rx="2" className={i === 1 ? "fill-accent" : "fill-primary"} />)}
      <path d="M60 152c4-16 12-24 22-28-2 14-10 24-22 28z" className="fill-primary-hover" />
      <circle cx="294" cy="46" r="36" className="fill-surface" />
      <circle cx="294" cy="46" r="32" className="fill-accent-soft" />
      <image href="/cute.gif" x="262" y="14" width="64" height="64" preserveAspectRatio="xMidYMid slice" clipPath="url(#join-mascot)" />
    </svg>
  );
}

/** "Welcome back": the mascot in a big circle between little plants. */
export function WelcomeArt() {
  return (
    <svg viewBox="0 0 340 190" className="w-full" aria-hidden="true">
      <defs><clipPath id="welcome-mascot"><circle cx="170" cy="92" r="52" /></clipPath></defs>
      <ellipse cx="170" cy="176" rx="120" ry="6" className="fill-foreground/25" />
      {[[38, 100, 60], [66, 120, 42], [276, 110, 52], [304, 128, 36]].map(([x, y, h]) => (
        <g key={x} className="stroke-foreground/80" strokeWidth="2" fill="none">
          <path d={`M${x} 174 C${x - 4} ${(y ?? 0) + 20} ${(x ?? 0) + 4} ${(y ?? 0) + 10} ${x} ${y}`} />
          <circle cx={x} cy={y} r="6" className="fill-foreground/80" />
          <path d={`M${x} ${(y ?? 0) + (h ?? 0) / 2} q14 -8 20 -22 q-16 2 -20 22z`} className="fill-primary-hover stroke-none" />
        </g>
      ))}
      <circle cx="170" cy="88" r="82" className="fill-surface/90" />
      <circle cx="252" cy="30" r="18" className="fill-error" />
      <circle cx="170" cy="92" r="56" className="fill-surface" />
      <image href="/cute.gif" x="118" y="40" width="104" height="104" preserveAspectRatio="xMidYMid slice" clipPath="url(#welcome-mascot)" />
    </svg>
  );
}

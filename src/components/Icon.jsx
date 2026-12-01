// VieyaLabs icon set — crisp monochrome line icons, one consistent geometry.
// Replaces emoji across SnapGoal. Inherits color via currentColor; size in px.
// Usage: <Icon name="target" size={20} color="#25E0A3" />

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' }

const ICONS = {
  // ---- football events ----
  ball: (<>
    <circle cx="12" cy="12" r="8.5" {...P} />
    <path d="M12 7.2l3.1 2.3-1.2 3.7h-3.8L8.9 9.5z" {...P} />
    <path d="M12 7.2V4.5M15.1 9.5l2.6-.8M13.9 13.2l1.7 2.2M10.1 13.2l-1.7 2.2M8.9 9.5l-2.6-.8" {...P} />
  </>),
  goalpost: (<>
    <path d="M4 6v12M20 6v12M4 6h16" {...P} />
    <path d="M4 10h16M4 14h16M8 6v12M12 6v12M16 6v12" style={{ ...P, strokeWidth: 1, opacity: 0.5 }} />
  </>),
  cornerflag: (<>
    <path d="M7 3v18" {...P} />
    <path d="M7 4h10l-3 3 3 3H7z" {...P} />
  </>),
  finishflag: (<>
    <path d="M6 3v18" {...P} />
    <path d="M6 4h12v8H6z" {...P} />
    <path d="M6 4h3v2h3v2h3v2h-3V8H9v2H6M9 6h3M12 8h3" style={{ ...P, strokeWidth: 1, opacity: 0.55 }} />
  </>),
  // ---- skills ----
  target: (<>
    <circle cx="12" cy="12" r="8.5" {...P} />
    <circle cx="12" cy="12" r="4.3" {...P} />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
  </>),
  glove: (<>
    <path d="M8 21v-5l-1.6-1.2a2 2 0 01.6-3.5L8 10.6V6a1.6 1.6 0 013.2 0v3M11.2 9V5.4a1.6 1.6 0 013.2 0V9M14.4 9V6.6a1.6 1.6 0 013.2 0V13a8 8 0 01-2.3 5.6l-.9.9v1.5" {...P} />
  </>),
  hand: (<>
    <path d="M9 11V5.5a1.5 1.5 0 013 0V10m0-0.5V4.4a1.5 1.5 0 013 0V11m0-1.2a1.5 1.5 0 013 0V15a7 7 0 01-7 7 7 7 0 01-6-3.4l-2-3.4a1.6 1.6 0 012.6-1.8L9 15" {...P} />
  </>),
  // ---- progression / rewards ----
  trophy: (<>
    <path d="M7 4h10v4a5 5 0 01-10 0z" {...P} />
    <path d="M7 5H4.5v1.5A3 3 0 007 9.3M17 5h2.5v1.5A3 3 0 0117 9.3" {...P} />
    <path d="M12 13v3M9 20h6M9.5 20l.5-4h4l.5 4" {...P} />
  </>),
  shield: (<>
    <path d="M12 3l7 2.6v5.2c0 4.3-2.9 7.3-7 8.9-4.1-1.6-7-4.6-7-8.9V5.6z" {...P} />
    <path d="M9 12l2 2 4-4" {...P} />
  </>),
  bolt: (<path d="M13 3L5 13h5l-1 8 8-11h-5z" {...P} />),
  gamepad: (<>
    <rect x="3" y="8" width="18" height="10" rx="4" {...P} />
    <path d="M8 11v4M6 13h4" {...P} />
    <circle cx="15.5" cy="12.5" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="18" cy="15" r="1.1" fill="currentColor" stroke="none" />
  </>),
  lock: (<>
    <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" {...P} />
    <path d="M8 10.5V8a4 4 0 018 0v2.5" {...P} />
    <circle cx="12" cy="15" r="1.1" fill="currentColor" stroke="none" />
  </>),
  flame: (<path d="M12 3c.5 3-2 4.2-2 7a2 2 0 104 0c0-.8-.3-1.3-.3-1.3.9.6 2.3 2 2.3 4.3a4 4 0 11-8 0c0-3.5 4-4.8 4-10z" {...P} />),
  star: (<path d="M12 4l2.1 4.6 5 .5-3.7 3.4 1.1 4.9L12 15.3 7.5 17.8l1.1-4.9L4.9 9.5l5-.5z" {...P} />),
  // ---- places / modes ----
  pitch: (<>
    <rect x="3" y="5" width="18" height="14" rx="2" {...P} />
    <path d="M12 5v14" {...P} />
    <circle cx="12" cy="12" r="2.6" {...P} />
    <path d="M3 9v6M21 9v6" style={{ ...P, strokeWidth: 1.4 }} />
  </>),
  swords: (<>
    <path d="M14.5 4H19v4.5L9.5 18H5v-4.5z" {...P} />
    <path d="M9.5 4H5v4.5L14.5 18H19v-4.5" {...P} />
  </>),
  skull: (<>
    <path d="M12 3a8 8 0 00-5 14.2V20h10v-2.8A8 8 0 0012 3z" {...P} />
    <circle cx="9" cy="12" r="1.6" {...P} />
    <circle cx="15" cy="12" r="1.6" {...P} />
    <path d="M10.5 20v-2M13.5 20v-2" {...P} />
  </>),
  refresh: (<>
    <path d="M20 12a8 8 0 11-2.3-5.6" {...P} />
    <path d="M18 3v4h-4" {...P} />
  </>),
  chat: (<path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2H9l-4 3.5V16H6a2 2 0 01-2-2z" {...P} />),
  clock: (<>
    <circle cx="12" cy="12" r="8.5" {...P} />
    <path d="M12 7.5V12l3 2" {...P} />
  </>),
  flag: (<>
    <path d="M6 3v18" {...P} />
    <path d="M6 4h12l-2.5 3.5L18 11H6z" {...P} />
  </>),
  plug: (<>
    <path d="M9 3v4M15 3v4" {...P} />
    <path d="M7 7h10v3a5 5 0 01-10 0z" {...P} />
    <path d="M12 15v6" {...P} />
  </>),
}

// card is special: a filled rounded rect in the card colour
function Card({ size, color }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" style={{ display: 'block' }}>
      <rect x="6.5" y="3.5" width="11" height="17" rx="2.2" fill={color} />
    </svg>
  )
}

export default function Icon({ name, size = 20, color, style, className }) {
  if (name === 'card') return <Card size={size} color={color || '#F5A623'} />
  const glyph = ICONS[name]
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
      style={{ display: 'block', color: color || 'currentColor', flexShrink: 0, ...style }}
    >
      {glyph || <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />}
    </svg>
  )
}

// Map legacy emoji -> icon name, for data tables that still carry emoji.
export const EMOJI_TO_ICON = {
  '⚽': 'ball', '🥅': 'goalpost', '🚩': 'cornerflag', '🏁': 'finishflag',
  '🎯': 'target', '🧤': 'glove', '🙏': 'hand',
  '🏆': 'trophy', '🛡️': 'shield', '🛡': 'shield', '⚡': 'bolt', '🎮': 'gamepad',
  '🔒': 'lock', '🔥': 'flame', '✨': 'star', '⭐': 'star', '💫': 'star',
  '🏟️': 'pitch', '🏟': 'pitch', '⚔️': 'swords', '⚔': 'swords',
  '💀': 'skull', '🔄': 'refresh', '💬': 'chat', '🏳️': 'flag', '🏳': 'flag',
  '🔌': 'plug', '💥': 'bolt',
}

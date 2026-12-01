// VieyaLabs icon set for SnapGoal.
// Standard glyphs come from Lucide (lucide-react, ISC license) for a polished,
// consistent, professional look. Football-specific glyphs that Lucide lacks
// (ball, goal, corner/finish flag, pitch, keeper glove, referee card) stay as
// bespoke SVGs on the same 24x24 / ~1.9px grid, so the whole set reads as one
// system. One <Icon name size color> API — unchanged for all callers.

import {
  Target, Hand, Trophy, Shield, Zap, Flame, Gamepad2, Lock, Swords,
  Skull, Clock, RefreshCw, Star, MessageCircle, Flag, Plug, Share2,
  Medal, Crown, Search, User, Calendar,
} from 'lucide-react'

// name -> Lucide component (core, stable export names)
const LUCIDE = {
  target: Target, hand: Hand, trophy: Trophy, shield: Shield, bolt: Zap,
  flame: Flame, gamepad: Gamepad2, lock: Lock, swords: Swords, skull: Skull,
  clock: Clock, refresh: RefreshCw, star: Star, chat: MessageCircle,
  flag: Flag, plug: Plug, share: Share2, medal: Medal, crown: Crown,
  search: Search, user: User, calendar: Calendar, bars: Medal,
}

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' }

// Bespoke football glyphs Lucide core doesn't cover — same grid/stroke.
const CUSTOM = {
  ball: (<>
    <circle cx="12" cy="12" r="8.5" {...P} />
    <path d="M12 7.2l3.1 2.3-1.2 3.7h-3.8L8.9 9.5z" {...P} />
    <path d="M12 7.2V4.5M15.1 9.5l2.6-.8M13.9 13.2l1.7 2.2M10.1 13.2l-1.7 2.2M8.9 9.5l-2.6-.8" {...P} />
  </>),
  goalpost: (<>
    <path d="M4 6v12M20 6v12M4 6h16" {...P} />
    <path d="M4 10h16M4 14h16M8 6v12M12 6v12M16 6v12" style={{ ...P, strokeWidth: 1, opacity: 0.5 }} />
  </>),
  pitch: (<>
    <rect x="3" y="5" width="18" height="14" rx="2" {...P} />
    <path d="M12 5v14" {...P} />
    <circle cx="12" cy="12" r="2.6" {...P} />
    <path d="M3 9v6M21 9v6" style={{ ...P, strokeWidth: 1.4 }} />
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
  glove: (<path d="M8 21v-5l-1.6-1.2a2 2 0 01.6-3.5L8 10.6V6a1.6 1.6 0 013.2 0v3M11.2 9V5.4a1.6 1.6 0 013.2 0V9M14.4 9V6.6a1.6 1.6 0 013.2 0V13a8 8 0 01-2.3 5.6l-.9.9v1.5" {...P} />),
}

function Card({ size, color }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" style={{ display: 'block' }}>
      <rect x="6.5" y="3.5" width="11" height="17" rx="2.2" fill={color} />
    </svg>
  )
}

export default function Icon({ name, size = 20, color, strokeWidth = 1.9, style, className }) {
  if (name === 'card') return <Card size={size} color={color || '#F5A623'} />

  const L = LUCIDE[name]
  if (L) {
    return (
      <L
        size={size}
        color={color || 'currentColor'}
        strokeWidth={strokeWidth}
        className={className}
        style={{ display: 'block', flexShrink: 0, ...style }}
        aria-hidden="true"
      />
    )
  }

  const glyph = CUSTOM[name]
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

// Legacy emoji -> icon name, for data tables that still carry emoji.
export const EMOJI_TO_ICON = {
  '⚽': 'ball', '🥅': 'goalpost', '🚩': 'cornerflag', '🏁': 'finishflag',
  '🎯': 'target', '🧤': 'glove', '🙏': 'hand',
  '🏆': 'trophy', '🛡️': 'shield', '🛡': 'shield', '⚡': 'bolt', '🎮': 'gamepad',
  '🔒': 'lock', '🔥': 'flame', '✨': 'star', '⭐': 'star', '💫': 'star',
  '🏟️': 'pitch', '🏟': 'pitch', '⚔️': 'swords', '⚔': 'swords',
  '💀': 'skull', '🔄': 'refresh', '💬': 'chat', '🏳️': 'flag', '🏳': 'flag',
  '🔌': 'plug', '💥': 'bolt',
}

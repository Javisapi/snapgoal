// VieyaLabs icon set for SnapGoal.
// Standard glyphs come from Lucide (lucide-react, ISC license) for a polished,
// consistent, professional look. Football-specific glyphs that Lucide lacks
// (ball, goal, corner/finish flag, pitch, keeper glove, referee card) stay as
// bespoke SVGs on the same 24x24 / ~1.9px grid, so the whole set reads as one
// system. One <Icon name size color> API — unchanged for all callers.

import {
  Target, Hand, Trophy, Shield, Zap, Flame, Gamepad2, Lock, Swords,
  Skull, Clock, RefreshCw, Star, MessageCircle, Flag, Plug, Share2,
  Medal, Crown, Search, User, CalendarDays, BarChart3, Icon as LucideIcon,
} from 'lucide-react'
import { soccerBall, goalNet, soccerPitch } from '@lucide/lab'

// name -> Lucide component
const LUCIDE = {
  target: Target, hand: Hand, trophy: Trophy, shield: Shield, bolt: Zap,
  flame: Flame, gamepad: Gamepad2, lock: Lock, swords: Swords, skull: Skull,
  clock: Clock, refresh: RefreshCw, star: Star, chat: MessageCircle,
  flag: Flag, plug: Plug, share: Share2, medal: Medal, crown: Crown,
  search: Search, user: User, calendar: CalendarDays, bars: BarChart3,
}

// name -> Lucide Lab iconNode (football glyphs the core set lacks)
const LAB = { ball: soccerBall, goalpost: goalNet, pitch: soccerPitch }

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' }

// Bespoke football glyphs neither Lucide core nor Lab cover — same grid/stroke.
const CUSTOM = {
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

  const lab = LAB[name]
  if (lab) {
    return (
      <LucideIcon
        iconNode={lab}
        size={size}
        color={color || 'currentColor'}
        strokeWidth={strokeWidth}
        className={className}
        style={{ display: 'block', flexShrink: 0, ...style }}
        aria-hidden="true"
      />
    )
  }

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

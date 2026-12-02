// VieyaLabs icon set for SnapGoal — professional library icons, one API.
// UI glyphs: Lucide (lucide-react, ISC). Football ball: Tabler (@tabler/
// icons-react, MIT). Goal + pitch: Lucide Lab (@lucide/lab, ISC). All
// line-style. Only the keeper glove and the referee card are custom
// (no library has a clean line equivalent). One <Icon name size color> API.

import {
  Target, Hand, Trophy, Shield, Zap, Flame, Gamepad2, Lock, Swords,
  Skull, Clock, RefreshCw, Star, MessageCircle, Flag, FlagTriangleRight,
  Plug, Share2, Medal, Crown, Search, User, Calendar, Hourglass, Check,
  Icon as LucideIcon,
} from 'lucide-react'
import { goalNet, soccerPitch } from '@lucide/lab'
import { IconBallFootball } from '@tabler/icons-react'

// name -> Lucide core component
const LUCIDE = {
  target: Target, hand: Hand, trophy: Trophy, shield: Shield, bolt: Zap,
  flame: Flame, gamepad: Gamepad2, lock: Lock, swords: Swords, skull: Skull,
  clock: Clock, hourglass: Hourglass, refresh: RefreshCw, star: Star,
  chat: MessageCircle, flag: Flag, cornerflag: Flag, finishflag: FlagTriangleRight,
  plug: Plug, share: Share2, medal: Medal, crown: Crown, check: Check,
  search: Search, user: User, calendar: Calendar, bars: Medal,
}

// name -> Lucide Lab iconNode (football glyphs, same line grid as Lucide)
const LAB = { goalpost: goalNet, pitch: soccerPitch }

// name -> Tabler component (soccer ball — line style, round)
const TABLER = { ball: IconBallFootball }

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' }

// Only glyphs no library covers cleanly.
const CUSTOM = {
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

  const baseStyle = { display: 'block', flexShrink: 0, ...style }

  const T = TABLER[name]
  if (T) return <T size={size} stroke={strokeWidth} color={color || 'currentColor'} className={className} style={baseStyle} aria-hidden="true" />

  const lab = LAB[name]
  if (lab) return <LucideIcon iconNode={lab} size={size} strokeWidth={strokeWidth} color={color || 'currentColor'} className={className} style={baseStyle} aria-hidden="true" />

  const L = LUCIDE[name]
  if (L) return <L size={size} strokeWidth={strokeWidth} color={color || 'currentColor'} className={className} style={baseStyle} aria-hidden="true" />

  const glyph = CUSTOM[name]
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className}
      style={{ ...baseStyle, color: color || 'currentColor' }}>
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
  '🔌': 'plug', '💥': 'bolt', '⏳': 'hourglass', '⌛': 'hourglass',
}

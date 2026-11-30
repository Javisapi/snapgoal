# SnapGoal Design System — "Floodlit Precision"

The single source of truth for SnapGoal's UI rebuild, by the VieyaLabs team.
Tokens + components live in [`src/styles/vieyalabs-ds.css`](../src/styles/vieyalabs-ds.css).
Interactive reference: [`design/redesign-demo/index.html`](./redesign-demo/index.html).

## Principles
1. **Colour carries meaning, not decoration.** Mint = *you*, coral = *rival*; each opponent gets its own accent so the feed reads at a glance.
2. **The clock is the hero.** One bold tabular timer; everything else stays quiet.
3. **No generic tells.** No emoji icons (custom SVG only), no idle blinking (motion only reacts to the user), no gradient-glow buttons, no uniform soft cards.
4. **Tactile, precise, premium** — scoreboard keys that press, flat chalk-lined panels, big Space Grotesk numerals.

## Tokens (see CSS `:root`)
- Surfaces: `--vl-bg` → `--vl-surf-hi` (midnight-pitch → black)
- Ink: `--vl-line`, `--vl-muted`, `--vl-muted-2`
- Duotone: `--vl-you` / `--vl-rival` (+ `-edge` for key shadows)
- Opponent accents: `--vl-c-violet|amber|sky|lime|orange|rose`
- Type: `--vl-disp` (Space Grotesk, display + timer), `--vl-ui` (Archivo, UI)
- Geometry: `--vl-r-sm|r|r-lg`, `--vl-sp`

## Components (classes)
`vl-key` (primary action) · `vl-key--ghost` · `vl-seg` (segmented) · `vl-card` + `vl-teamrow` (score card) · `vl-panel` + `vl-slat` (lists) · `vl-stat` (comparison bars) · `vl-clock` (timer) · `vl-nav` (bottom nav) · `vl-icon` (SVG icons).

## Rollout plan (screen-by-screen, each a PR through reviewer + security)
1. **Home** and **Game** (highest impact) → first PR.
2. Queue, Result, Ranking, Duels, Leagues, League → next.
3. Academy, Skills, Missions, ProStats, MatchRecord, Tutorial, Rules, Admin → last.
Each screen: swap inline styles for these classes, keep all logic/data untouched, verify the flow, then merge. **No screen ships without the reviewer + security gate.**

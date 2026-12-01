# SnapGoal — Monetization & Go-to-Market (Growth v1)

By the VieyaLabs growth function. SnapGoal is a web PWA, so purchases go through **Stripe** (no 30% platform cut while we're a PWA — a real edge; revisit Apple IAP only if/when we wrap for the App Store). Proposals below; nothing goes live without CEO/Javi approval.

## Model: freemium, cosmetics-first, with a Pro tier and a Season Pass
Keep the competitive core **not pay-to-win**. Revenue comes from identity/convenience/season content, not from buying wins.

### 1. SnapGoal PRO (subscription) — the anchor
The app already has a "pro" badge + PRO stats, so the surface exists.
- Unlocks: full PRO stats & head-to-head analytics, exclusive cosmetics drop each season, ad-free, extra daily missions, profile customization.
- **Price:** €3.99/mo or **€29.99/yr** (annual anchored as "save 37%"). Free 7-day trial.

### 2. Season Pass — retention engine
The app has Seasons. Add a free track + premium track of rewards earned by playing.
- **Price:** €4.99/season. Rewards: cosmetics, skill refills, XP boosts (not win-guarantees).

### 3. Cosmetics (one-off, Stripe) — the safe revenue
No competitive advantage → no backlash. Ball skins, goal-celebration animations (great fit for framer-motion), profile frames, username colors, the timer's look.
- **Price:** €1.99–€4.99.

### 4. Skill packs (consumables) — handle with care
Skills (Sniper/Iron Fist/Mano de Dios) are wagered in Retos. Selling refills risks pay-to-win + gambling optics.
- **Guardrails:** skills are *chances*, never guaranteed goals (already true in the rules); cap purchasable amounts; **no randomized paid loot boxes**; wagers are virtual-item only, never real money (keeps us clear of gambling regulation, esp. for minors in EU/UK).
- **Price:** €0.99 / €2.99 / €6.99 tiers. Position as "practice ammo," not "buy wins."

## Paywall A/B tests (RevenueCat/Stripe + a feature flag — config, not code)
1. **Surface:** PRO paywall on the "PRO stats" tap **vs** a soft offer after a close loss.
2. **Price:** PRO €3.99 vs €4.99 / mo.
3. **Trial length:** 7-day vs none.
Metrics per variant: trial-start %, trial→paid %, ARPU, D1/D7 retention. One variable per test; pre-register a stop rule.

## Instrument first (cheaper than guessing)
Add lightweight analytics (PostHog or Umami) for the core funnel: install → first match → D1 return → purchase. Measure before spending on changes. The existing **"Invita a un amigo"** becomes a tracked referral loop (reward both sides with a cosmetic or skill pack).

## Distribution & launch
- **PWA landing page** is our "store": a sharp one-screen site with "Add to Home Screen". Copy drafted in `growth/STORE_COPY.md`.
- **Launch channels:** Product Hunt; X/Twitter; r/soccer, r/webgames, r/footballmanagergames; and **TikTok/Reels** — the centésima clutch-stop moments are inherently short-video-friendly (show a last-second :00 goal). Drafts in `growth/LAUNCH_POSTS.md`.
- **Hook for virality:** shareable match-result cards (the redesigned Result screen) with a deep link to rematch.

## 90-day targets (to refine with real baseline data)
- Instrumentation live + baseline funnel measured — week 1–2.
- PRO + cosmetics live behind a paywall test — week 3–4.
- First Season Pass — next season boundary.
- North-star: **paying-user % and D7 retention**, not installs.

## Compliance notes
No real-money wagering; no paid randomized loot boxes; clear pricing and easy cancellation (no dark patterns); age-appropriate given a likely-young audience. These protect us from App Store rejection later and from regulatory risk now.

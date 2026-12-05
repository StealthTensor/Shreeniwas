# Shreeniwas member app — design system

Concept redesign of the distributor portal as a mobile-first web app (PWA). Built for a pitch
demo; every number is deterministic sample data. The Expo app in `../shreeniwas-app` is reserved
for the native phase and will port these screens.

## Principles

1. **Money first.** Members open the app to see what they earned and what they can withdraw.
   Home leads with Income Received (paid straight to the bank; there is no e-wallet), then the statistics, then team. Every number is `tabular-nums`.
2. **Colour means something.** Zinc neutrals carry the UI. Emerald = money in / positive.
   Amber = attention, rank, the weaker leg. Rose = failure only (never for normal outflows).
   Sky = information. Brand `forest-950` + `sprout` fill exactly one signature surface per screen
   (Home balance card, primary CTA, logo).
3. **Language before login.** The first screen is a language picker that shows each script by
   sight. All five languages (en, hi, mr, te, fr) are complete; digits stay Latin everywhere so
   amounts read the same in every language.
4. **One tap to the common jobs.** Withdraw, add member, reorder, see the tree, get help.
5. **Calm motion.** Springs for value changes, quint ease-out for entrances, transform/opacity
   only, and `prefers-reduced-motion` respected globally (`MotionConfig reducedMotion="user"`).

## Tokens (`src/styles/index.css`)

| Token | Value | Use |
|---|---|---|
| `forest-50…950` | deep green ramp | brand surfaces, selection |
| `sprout` | `#c2f27a` | brand accent on dark green, dark-mode primary CTA |
| `ease-out-quint` | `cubic-bezier(.23,1,.32,1)` | all non-spring transitions |
| Card | `rounded-3xl`, 1px `zinc-200/80` (`zinc-800/80` dark), white / `zinc-950` | every surface |
| Inset tray | `rounded-2xl bg-zinc-100/70` | grouping inside a card |
| Fonts | Geist + Noto Sans Devanagari + Noto Sans Telugu; Geist Mono for IDs | |

Indic text gets `indic-relax` (line-height 1.55) on multi-line copy.

## Motion (`src/lib/motion.ts`)

- `spring` (380/34) for pills, layout; `springSnappy` (520/30) for small toggles.
- `enter(i)`: 8px rise + fade, 40ms stagger per section.
- `NumberRoll`: per-digit wheels keyed from the right, so a new leading digit slides in.
- `MetricChart`: 2px ink line draws in; dashed previous period; scrub-to-read.

## Components

- `components/ui`: Button / ButtonLink, IconButton / IconLink (with badge), Card / CardLink,
  SectionHeader / Eyebrow, Segmented (sliding pill), NumberRoll, Avatar (hue-tinted initials +
  status dot), Badge, IconTile, Money (semantic sign), ListRow / ListGroup, Field / TextInput /
  Select / Textarea, OtpInput (one real input, six painted boxes), Sheet (vaul), Skeleton,
  Progress / Ring, EmptyState, Switch, Choice.
- `components/charts`: MetricChart, Sparkbars, StackedBar, `monotonePath` (Fritsch–Carlson).
- `components/domain`: TxRow, RankBadge / RankIcon. `lib/tx-meta.tsx` is the single source of
  truth for transaction icons, tones and the income palette.
- `components/layout`: AppFrame (430px column), TabBar, PageHeader (collapsing large title),
  Page / BottomBar, PresenterPanel (desktop rail: phone QR, language, theme, demo reset).

## Data layer

- `services/api.ts`: mock repository with the same async surface a real backend client would
  have. zod schemas validate every write at the trust boundary. State changes replace objects;
  nothing is mutated in place. Swap this file for a real client and the screens don't change.
- `services/queries.ts`: TanStack Query hooks + mutations with invalidation.
- `data/seed.ts`: deterministic seed (mulberry32), stable across reloads and screenshots.
- `state/*`: Zustand (persisted) for prefs, demo session and cart only. Server data lives in
  the query cache.

## i18n

`src/i18n/locales/<lng>/<ns>.json`, loaded automatically. Namespaces: common, auth, home,
notifications, team, shop, account, commission, invoice. Edit the JSON directly (it is the source of
truth; the old generators are archived in `scripts/archive/i18n-bootstrap/`) and run
`node scripts/check-i18n.mjs` to confirm all five languages have the same keys.

## Gates

```bash
npm run typecheck              # tsc, strict
node scripts/check-i18n.mjs    # key parity + {{placeholder}} parity across all languages
npm run build
node scripts/shot.mjs --theme both --full /app/home   # screenshots; fails on console errors
```

## Demo rules

- Sample data only. The demo member (Ramesh Patil, SI8041203) is invented.
- Demo OTP is `246810`; "Use demo member" fills everything in.
- "Concept · demo data" labelling stays on the welcome, login and presenter screens.

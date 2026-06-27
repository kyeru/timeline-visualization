# What Was Built

Local-only web app (`Node.js` + `Express` + vanilla HTML/CSS/JS) that visualizes company timeline events stored in `data/events.yaml`.

| Page | Route | Purpose |
|------|-------|---------|
| Timeline | `/` | Vertical interactive timeline with zoom, sort modes, significance styling |
| Manage | `/manage` | Add, update, delete events |

# Evolution (Compressed)

| # | Date | Theme |
|---|------|-------|
| 000 | 2026-04-25 | MVP: timeline + CRUD pages; event schema (datetime, description, optional link, significance) |
| 001 | 2026-04-25 | Process: record every requirement change in `checkpoints/` |
| 002 | 2026-04-25 | Process: warn on conflicts and technically unclear/infeasible requests |
| 003 | 2026-04-25 | Scope: lightweight stack, local file storage, no auth, UI polish deferred |
| 004 | 2026-04-25 | Data: YAML selected; project path fixed |
| 005 | 2026-04-26 | Timeline zoom by significance visibility (`High`/`Mid`/`Low` filter levels) |
| 006 | 2026-04-26 | Zoom buttons labeled `+` / `-` |
| 007 | 2026-04-26 | Zoom button order: `+` left, `-` right |
| 008 | 2026-04-26 | Zoom status text beside buttons; significance literals standardized to `High`/`Mid`/`Low` |
| 009 | 2026-04-27 | Vertical left rail + right cards; oldest/newest toggle; scroll; year-month labels on rail |
| 010 | 2026-04-27 | Bugfix: case-insensitive significance recognition in UI |
| 011 | 2026-04-27 | Test data: 20 events in YAML for scroll validation |
| 012 | 2026-04-27 | Thicker rail to contain marker and labels |
| 013 | 2026-04-27 | Monochrome contrast hierarchy (later superseded); wider rail for full year-month text |
| 014 | 2026-04-27 | Warm colors (`High`=Red, `Mid`=Orange, `Low`=Yellow) + extra High emphasis |
| 015 | 2026-05-14 | High events: larger card, larger font, colored inner border; hide significance label on timeline cards |

# Requirements

## Event Schema

- `id` (string)
- `datetime` (ISO, required)
- `description` (one-liner, required)
- `referenceLink` (optional)
- `significance`: `High` | `Mid` | `Low` (recognized case-insensitively)

## Timeline Page

**Layout**
- Vertical line on the left; event cards on the right
- Rail thick enough for marker dot and full year-month label text
- Year-month labels positioned along the rail when month changes
- Scrollable timeline viewport

**Sort modes** (button toggle)
- `Oldest First`: oldest at top
- `Newest First`: newest at top

**Zoom controls** (upper-right of timeline panel)
- Status text to the right of buttons; one word only: `High`, `Mid`, or `Low`
- Buttons: `+` (left), `-` (right)
- Zoom in: `High → Mid → Low` (shows more events)
- Zoom out: `Low → Mid → High` (shows fewer events)
- Visible events by level:
  - `High`: `High` only
  - `Mid`: `High` + `Mid`
  - `Low`: `High` + `Mid` + `Low`

**Visual design**
- Warm significance colors: Red / Orange / Yellow
- `High` gets extra emphasis (glow, shadow, background accent)
- `High` cards: larger box, larger typography, colored border around inner text area
- Significance label text is **not** shown on timeline event cards
- Event description remains clearly visible

## Manage Page

- Add, update, delete events
- Significance may still appear in manage UI for editing

## Technical & Runtime

- Stack: Node.js, Express, vanilla frontend, `js-yaml`
- Storage: local YAML file (`data/events.yaml`)
- Local desktop only; no admin authorization
- UI look-and-feel discussion deferred beyond implemented styling

## Process & Quality

- Compare new requirements against existing ones
- Warn on conflicts and unclear/infeasible requests; confirm before implementing
- Record every requirement update as a numbered checkpoint in `checkpoints/`
- Significance values must work regardless of input casing

# Implementation Map

| Area | Files |
|------|-------|
| Server / API | `server.js` |
| Data | `data/events.yaml` |
| Timeline UI | `public/index.html`, `public/timeline.js`, `public/styles.css` |
| Manage UI | `public/manage.html`, `public/manage.js` |
| Package | `package.json` |
| History | `checkpoints/*.md` |

# Superseded Decisions

- **013 monochrome palette** — replaced by warm Red/Orange/Yellow in 014
- **Lowercase significance literals** — replaced by capitalized `High/Mid/Low` in 008; case-insensitive handling added in 010
- **Word zoom labels** (`Zoom In`/`Zoom Out`) — replaced by `+`/`-` in 006
- **Simple stacked cards** — replaced by vertical rail layout in 009

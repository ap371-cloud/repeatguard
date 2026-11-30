---
name: RepeatGuard
description: Warm enamel grievance intelligence console with black, light red, and light golden.
colors:
  shell: "#0b0909"
  panel: "#171211"
  panel-raised: "#231a18"
  seam: "#3d2a26"
  ink: "#fff5ed"
  muted: "#d8b8ac"
  faint: "#a08177"
  road: "#ff9e96"
  power: "#f6d08c"
  water: "#e9c6a2"
  sanitation: "#f0dfca"
  public-health: "#cf8d84"
  focus: "#f6d08c"
typography:
  body:
    fontFamily: "Fira Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Fira Sans, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.01em"
  metric:
    fontFamily: "Fira Code, ui-monospace, monospace"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  micro:
    fontFamily: "Fira Code, ui-monospace, monospace"
    fontSize: "10px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "0.02em"
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  pill: "999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.power}"
    textColor: "{colors.shell}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "16px"
  input:
    backgroundColor: "rgba(11,9,9,0.7)"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  badge:
    backgroundColor: "rgba(246,208,140,0.10)"
    textColor: "{colors.power}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  nav-active:
    backgroundColor: "{colors.panel-raised}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
---

## Overview

**Creative North Star: "The Warm Enamel Ledger."**

RepeatGuard is an officer's ledger for repeat grievances: black enamel ground, cream figures, light red for risk, and light golden for action. It is deliberately not a cool-blue SaaS dashboard. Every function lives on its own page, reachable from a persistent left rail, so the work stays legible as the dataset grows.

The product loop is unchanged: screen a complaint, inspect the evidence behind a cause line, accept a preventive action, verify the record, and watch the repeat-rate projection move. Database writes and audit events make that loop durable without adding a login screen.

**Key Characteristics:**

- Dedicated page per function, persistent navigation.
- Black + light red + light golden, used only with meaning.
- Evidence first, action second, verification third.
- Optional Supabase persistence with local fallback.
- Append-only audit trail and SHA-256 record/dataset hashes.

**The Ground Rule.** Black is the ground, not a backdrop for floating white cards. Panels are cut from char-black and separated by warm hairline seams.

**The Ink Rule.** Light red marks risk, light golden marks action and focus, pale cream marks prevented or verified. Colour never decorates.

## Colors

| Token | Value | Role |
| --- | --- | --- |
| shell | `#0b0909` | Page ground |
| panel | `#171211` | Panel surface |
| panel-raised | `#231a18` | Hover / active surface |
| seam | `#3d2a26` | Hairline borders and grid |
| ink | `#fff5ed` | Primary text and active marks |
| muted | `#d8b8ac` | Secondary text |
| faint | `#a08177` | Metadata and inactive marks |
| road | `#ff9e96` | Critical risk / Roads |
| power | `#f6d08c` | Elevated risk / Power / focus |
| water | `#e9c6a2` | Water / neutral line |
| sanitation | `#f0dfca` | Prevented / verified / Sanitation |
| public-health | `#cf8d84` | Public Health line |
| focus | `#f6d08c` | Keyboard focus ring |

**The Contrast Rule.** Body text uses `ink` or `muted` on `shell`/`panel`. `faint` is metadata only. Every focus ring uses `focus` with a 2px offset.

## Typography

- **Body** — Fira Sans 13px / 1.5 for interface copy.
- **Label** — Fira Sans 11px / 500 for controls, badges, and table headers.
- **Metric** — Fira Code 24px / 600 with tabular figures for scores, dates, counts, IDs, and hashes.
- **Micro** — Fira Code 10px for subtitle ticks, DB status, and table metadata.

**The Two-Voice Rule.** Fira Sans explains; Fira Code measures. Never set prose in the mono face and never set a number in the sans face when it sits in a metric row.

## Layout

A persistent 240px left rail holds the seven section links and the database status card. The top bar carries the page title, live DB chip, and CSV upload drawer. On smaller screens the rail becomes a slide-out drawer.

Each page uses its own column logic: Overview uses three columns (Radar / Cause Network / Pulse); Radar and Intake use form + explanation; Causes uses list + detail; Prevention uses chart + actions; Queue uses a full-width table; Audit uses verification + log.

Breakpoints: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px. Content max-width is 1500px.

**The Page Rule.** One function per route. Do not collapse separate functions back into one scrolling page.

**The Column Rule.** Give the primary action the wider column and the evidence/db context the narrower one. Keep table pages full-width.

## Elevation & Depth

Depth comes from tonal layering: `shell` → `panel` → `panel-raised`. Panels carry one ambient shadow, `0 14px 34px rgba(0,0,0,0.42)`. No cool glows, no gradient cards.

## Shapes

Panels use 10px radius, controls 6px, scrollbar thumb and live dot `pill`. Stations and interchanges are circles; controls, badges, and cards are rectangles. Hairline borders use `seam`.

**The Station Rule.** A circle always means a node in the cause network or a status dot. If it is not one of those, use a rectangle.

## Components

- **Sidebar nav** — active item uses a seam-bordered raised surface and ink text; inactive items stay muted.
- **Panel** — char-black surface, 1px seam, header with title + mono metadata, 16px body padding.
- **Button** — primary uses golden on black; ghost uses transparent with seam border; verify uses outline.
- **Badge** — 11px label, tinted background, border matching its ink.
- **Input / Select / Textarea** — shell-tinted fill, seam border, golden focus border and ring.
- **CauseTrail** — SVG map with warm grid, coloured branch lines, station circles, and one interchange. Active line gets a cream dashed trace; reduced motion disables it.
- **Audit table** — monospaced hash and timestamp columns; event badges use the same risk language.

## Do's and Don'ts

- Do keep each function on its own page.
- Do use Fira Code for every score, ID, date, count, and hash.
- Do show evidence and audit events beside the action that created them.
- Do keep Supabase keys publishable-only and out of source control.
- Don't add hero sections, cool blues, or decorative gradients.
- Don't use colour without a state or department meaning.
- Don't fabricate real citizen data; keep the dataset visibly synthetic.
- Don't ship anonymous RLS policies to production without tightening them.

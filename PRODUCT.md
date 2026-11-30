# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite (user-confirmed), React Router for separate pages. Analysis stays client-side: TF-IDF + cosine, rule-based causes. Optional Supabase free-tier Postgres via browser publishable key, with RLS policies and an append-only audit log; localStorage fallback when no keys are configured. Tailwind CSS, Recharts, PapaParse.

## Users

Primary: a grievance officer reviewing a queue of citizen complaints, usually at a desk during a shift. Their job is to spot which complaints will recur, understand why, and record a preventive action before closure.

Secondary: a citizen submitting a new complaint through a short intake form. This supports the demo loop but is not the primary surface.

## Product Purpose

Stop repeat complaints by closing the loop: detect recurrence risk, explain the likely root cause with evidence, suggest a prevention action, and show whether the repeat rate actually dropped. Success in the demo is an officer going from a raw complaint list to a defensible preventive decision in under a minute, with a visible before/after metric.

## Positioning

Most grievance tools classify and route. RepeatGuard is built around the *cause* and the *second occurrence*: every new complaint is scored against past complaints, every cluster carries an evidence trail, and every suggested action is tracked against repeat-rate change. Decisions stay with the officer.

## Operating Context

Hackathon judging demo across separate pages. An officer uploads an anonymised CSV (or uses the built-in synthetic dataset), screens a complaint on the Radar page, opens cause evidence, accepts a prevention action, verifies a filing, and watches the simulated repeat rate fall. Data stays in the browser unless Supabase keys are configured.

## Capabilities and Constraints

Must-have for v1: separate pages for Overview, Radar, Root Causes, Prevention, Intake, Queue, and Audit; Repeat Radar scoring; evidence-backed Root Cause Cards; Prevention Actions with before/after metric; CSV upload; citizen intake; SHA-256 dataset/record hashes; append-only audit log; verification action.

Constraints: entirely free. Optional Supabase free tier with a browser-safe publishable key; never a secret/service-role key in the frontend. No login UI — anonymous RLS policies are for the demo only and must be tightened before production. Uses TF-IDF character n-grams and cosine similarity in the browser; rule-based causes instead of a paid LLM. Dataset is synthetic and labelled as such.

## Brand Commitments

Name: RepeatGuard. Voice: concise, evidence-first, officer-facing. No invented customers, benchmarks, or government endorsement.

## Evidence on Hand

No real dataset. A deterministic synthetic generator will create ~400 anonymised complaints with seeded failure patterns (transformer faults, garbage route misses, potholes after rain) so the repeat story is demonstrable. This absence must stay visible in the UI.

## Product Principles

- Evidence before assertion: every root cause shows the complaints behind it.
- Human review stays final: the tool recommends, it does not auto-close.
- Privacy by default: hashed citizen IDs, no raw personal data; hosted sync is opt-in through Supabase keys.
- Closed loop: detection, cause, action, verification, and measured outcome belong in one product.
- Free and offline-capable: local fallback works without keys; Supabase adds hosted persistence when configured.

## Accessibility & Inclusion

Keyboard-operable controls, visible focus, 4.5:1 text contrast, reduced-motion respect, and status conveyed by text and shape as well as color. Demo copy stays in clear English with occasional Hinglish hints for the local audience.

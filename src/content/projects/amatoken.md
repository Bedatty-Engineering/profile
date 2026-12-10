---
locale: en
translationKey: amatoken
pathSlug: amatoken
published_at: "2026-12-10"
updated_at: "2026-12-10"
title: "amatoken: Local AI Usage and Cost Dashboard"
description: "A self-hosted dashboard that aggregates Claude Code and Codex session data, token usage, estimated costs, budgets, and pricing."
seo_title: "amatoken | AI Usage and Cost Dashboard | Lucas Bedatty"
seo_description: "Explore amatoken, a local dashboard for Claude Code and Codex usage, token costs, budgets, pricing, and session-level operations."
technologies:
  - Go
  - Docker
  - SQLite
  - Claude Code
  - Codex
  - OpenRouter
github_link: "https://github.com/Bedatty-Engineering/amatoken"
architecture_notes: "A Go service ingests local Claude Code and optional Codex session files, stores normalized usage in SQLite, and serves an HTTP dashboard. Pricing data is maintained separately from session ingestion, while optional RTK history and Codex model metadata enrich the views."
---

## Overview

amatoken is a self-hosted dashboard for exploring AI coding usage and costs. It reads local Claude Code session history and can also ingest Codex sessions, then organizes token usage, estimated costs, and activity by project, session, and model.

## 🧭 Local data flow

~~~mermaid
flowchart LR
  Claude["🧠 Claude Code sessions"] --> Import["📥 Local ingestion"]
  Codex["🤖 Codex sessions"] --> Import
  Import --> DB[("🗄️ SQLite")]
  Pricing["💱 OpenRouter pricing"] --> Dashboard["📊 Local dashboard"]
  DB --> Dashboard
  RTK["📉 Optional RTK history"] --> Dashboard
~~~

## Usage views

The dashboard brings usage and pricing information together with budgets, savings, and session details. Optional local sources can add RTK usage history and Codex model metadata when available.

amatoken runs in a local container and persists its database in a Docker volume. Session files remain on the machine and are mounted for the operations the application supports. The project is intended for personal, self-hosted observability rather than a hosted usage service.

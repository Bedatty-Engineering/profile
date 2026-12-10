---
locale: en
translationKey: in-cash-out
pathSlug: in-cash-out
published_at: "2026-12-10"
updated_at: "2026-12-10"
title: "in-cash-out: Local Household Finance App Foundation"
description: "A local development foundation for a household finance app, with a web client, authentication, PostgreSQL, worker, migrations, and seeded data."
seo_title: "in-cash-out | Household Finance App Foundation | Lucas Bedatty"
seo_description: "Explore the local-only in-cash-out finance app foundation and its Docker Compose stack for web, authentication, PostgreSQL, migrations, and tests."
technologies:
  - Next.js
  - TypeScript
  - PostgreSQL
  - GoTrue
  - Docker Compose
  - Playwright
github_link: "https://github.com/Bedatty-Engineering/in-cash-out"
architecture_notes: "A Docker Compose environment coordinates the Next.js web app, GoTrue authentication, PostgreSQL, a worker health endpoint, Mailpit, versioned migrations, and idempotent seed data. Browser and smoke checks run inside the Compose network; the repository currently targets local development."
---

## Overview

in-cash-out is the local development foundation for a household finance application. Its Compose stack brings up the web app, authentication service, PostgreSQL database, worker, Mailpit inbox, migrations, and sample identities together for development.

## 🧭 Local stack

~~~mermaid
flowchart LR
  User["👨‍👩‍👧 Household users"] --> Web["🖥️ Next.js app"]
  Web --> Auth["🔐 GoTrue"]
  Web --> DB[("🐘 PostgreSQL")]
  Worker["⚙️ Worker"] --> DB
  Migrations["🧱 Versioned migrations"] --> DB
  Seed["🌱 Sample data"] --> DB
  Tests["🧪 Browser and smoke checks"] --> Web
  Tests --> Auth
  Tests --> Worker
~~~

## Development and verification

Migrations apply in order and record checksums before dependent services start. The seed job creates repeatable sample households and finance data. Playwright browser flows exercise household sharing and isolation, while health checks cover the web, worker, and authentication services.

The checked-in setup is explicitly local-only. It does not configure production hosting, Kubernetes, or external email delivery, making the repository a foundation for developing and verifying the application stack on a workstation.

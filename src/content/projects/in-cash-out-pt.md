---
locale: pt
translationKey: in-cash-out
pathSlug: in-cash-out
published_at: "2026-12-10"
updated_at: "2026-12-10"
title: "in-cash-out: Base Local para App de Finanças Domésticas"
description: "Uma base de desenvolvimento local para um app de finanças domésticas, com interface web, autenticação, PostgreSQL, worker, migrations e dados de exemplo."
seo_title: "in-cash-out | Base de App de Finanças Domésticas | Lucas Bedatty"
seo_description: "Conheça a base local do app in-cash-out e sua stack Docker Compose para web, autenticação, PostgreSQL, migrations e testes."
technologies:
  - Next.js
  - TypeScript
  - PostgreSQL
  - GoTrue
  - Docker Compose
  - Playwright
github_link: "https://github.com/Bedatty-Engineering/in-cash-out"
architecture_notes: "Um ambiente Docker Compose coordena a aplicação web em Next.js, autenticação GoTrue, PostgreSQL, health endpoint do worker, Mailpit, migrations versionadas e dados de exemplo idempotentes. Testes de navegador e smoke tests executam na rede do Compose; o repositório atualmente é voltado ao desenvolvimento local."
---

## Visão geral

O in-cash-out é a base local de desenvolvimento de uma aplicação de finanças domésticas. Sua stack Compose inicia em conjunto a aplicação web, o serviço de autenticação, o banco PostgreSQL, o worker, a caixa de entrada Mailpit, as migrations e identidades de exemplo.

## 🧭 Stack local

~~~mermaid
flowchart LR
  User["👨‍👩‍👧 Pessoas da casa"] --> Web["🖥️ App Next.js"]
  Web --> Auth["🔐 GoTrue"]
  Web --> DB[("🐘 PostgreSQL")]
  Worker["⚙️ Worker"] --> DB
  Migrations["🧱 Migrations versionadas"] --> DB
  Seed["🌱 Dados de exemplo"] --> DB
  Tests["🧪 Testes de navegador e smoke"] --> Web
  Tests --> Auth
  Tests --> Worker
~~~

## Desenvolvimento e verificação

As migrations são aplicadas em ordem e registram checksums antes da inicialização dos serviços dependentes. O job de seed cria dados repetíveis para famílias e finanças. Fluxos de navegador com Playwright verificam compartilhamento e isolamento entre domicílios; health checks cobrem a aplicação web, o worker e a autenticação.

A configuração versionada é explicitamente local. Ela não prepara hosting de produção, Kubernetes ou envio de e-mail externo, servindo como base para desenvolver e validar a stack da aplicação em uma máquina de trabalho.

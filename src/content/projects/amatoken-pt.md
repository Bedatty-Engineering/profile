---
locale: pt
translationKey: amatoken
pathSlug: amatoken
published_at: "2026-12-10"
updated_at: "2026-12-10"
title: "amatoken: Dashboard Local de Uso e Custos de IA"
description: "Um dashboard self-hosted que reúne dados de sessões do Claude Code e Codex, uso de tokens, custos estimados, orçamentos e preços."
seo_title: "amatoken | Dashboard de Uso e Custos de IA | Lucas Bedatty"
seo_description: "Conheça o amatoken, um dashboard local para uso do Claude Code e Codex, custos de tokens, orçamentos, preços e operações por sessão."
technologies:
  - Go
  - Docker
  - SQLite
  - Claude Code
  - Codex
  - OpenRouter
github_link: "https://github.com/Bedatty-Engineering/amatoken"
architecture_notes: "Um serviço em Go ingere arquivos locais de sessões do Claude Code e, opcionalmente, do Codex, normaliza o uso no SQLite e serve um dashboard HTTP. Os preços são mantidos separados da ingestão de sessões; histórico opcional do RTK e metadados de modelos do Codex enriquecem as visualizações."
---

## Visão geral

O amatoken é um dashboard self-hosted para explorar o uso e os custos de ferramentas de programação com IA. Ele lê o histórico local de sessões do Claude Code e também pode ingerir sessões do Codex, organizando tokens, custos estimados e atividade por projeto, sessão e modelo.

## 🧭 Fluxo local dos dados

~~~mermaid
flowchart LR
  Claude["🧠 Sessões do Claude Code"] --> Import["📥 Ingestão local"]
  Codex["🤖 Sessões do Codex"] --> Import
  Import --> DB[("🗄️ SQLite")]
  Pricing["💱 Preços do OpenRouter"] --> Dashboard["📊 Dashboard local"]
  DB --> Dashboard
  RTK["📉 Histórico opcional do RTK"] --> Dashboard
~~~

## Visualizações de uso

O dashboard reúne uso e preços com informações de orçamento, economia e detalhes das sessões. Fontes locais opcionais podem acrescentar o histórico do RTK e metadados de modelos do Codex quando estiverem disponíveis.

O amatoken executa em um container local e mantém o banco em um volume Docker. Os arquivos de sessão permanecem na máquina e são montados conforme as operações suportadas pela aplicação. O projeto oferece observabilidade pessoal e self-hosted, não um serviço hospedado de uso.

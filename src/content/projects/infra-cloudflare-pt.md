---
locale: pt
translationKey: infra-cloudflare
pathSlug: infra-cloudflare
published_at: "2026-12-10"
updated_at: "2026-12-10"
title: "infra-cloudflare: Infraestrutura Cloudflare como Código"
description: "Módulos Terraform e stacks independentes para hosting, DNS e infraestrutura de deploy na Cloudflare."
seo_title: "infra-cloudflare | Infraestrutura Terraform para Cloudflare | Lucas Bedatty"
seo_description: "Veja como o infra-cloudflare organiza infraestrutura Cloudflare com módulos reutilizáveis, estado Terraform isolado e CI por stack."
technologies:
  - Terraform
  - Cloudflare
  - GitHub Actions
  - Terraform Cloud
  - Infraestrutura como Código
github_link: "https://github.com/Bedatty-Engineering/infra-cloudflare"
architecture_notes: "Módulos Terraform reutilizáveis são consumidos por raízes de stacks independentes, cada uma com backend, configuração do provider, variáveis e estado próprios. O GitHub Actions seleciona stacks afetadas para planos paralelos em pull requests e aplica mudanças em main."
---

## Visão geral

O infra-cloudflare gerencia hosting, DNS e infraestrutura de deploy na Cloudflare com Terraform. Módulos compartilhados fornecem blocos reutilizáveis, enquanto stacks independentes definem a infraestrutura de cada site ou ambiente.

## 🧭 Fluxo das stacks

~~~mermaid
flowchart LR
  Modules["🧱 Módulos Terraform compartilhados"] --> Stacks["📦 Stacks independentes"]
  Stacks --> State["🗃️ Estado isolado"]
  PR["🔎 Pull request"] --> Plan["🧮 Plano das stacks afetadas"]
  Main["🚀 Merge em main"] --> Apply["☁️ Aplicar infraestrutura"]
  Plan --> Apply
~~~

## Isolamento e entrega

Cada stack tem sua própria raiz Terraform e seu próprio estado, limitando o impacto de mudanças entre sites. O Makefile oferece a interface padrão para operações locais com Terraform.

O GitHub Actions planeja apenas as stacks afetadas por uma pull request. Mudanças em módulos compartilhados executam planos para todas as stacks; alterações aprovadas e mergeadas em main são aplicadas pelo workflow do repositório.

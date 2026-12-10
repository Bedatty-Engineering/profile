---
locale: en
translationKey: infra-cloudflare
pathSlug: infra-cloudflare
published_at: "2026-12-10"
updated_at: "2026-12-10"
title: "infra-cloudflare: Cloudflare Infrastructure as Code"
description: "Terraform modules and independent stacks for Cloudflare hosting, DNS, and deployment infrastructure."
seo_title: "infra-cloudflare | Cloudflare Terraform Infrastructure | Lucas Bedatty"
seo_description: "See how infra-cloudflare organizes Cloudflare infrastructure as code with reusable modules, isolated Terraform state, and per-stack CI."
technologies:
  - Terraform
  - Cloudflare
  - GitHub Actions
  - Terraform Cloud
  - Infrastructure as Code
github_link: "https://github.com/Bedatty-Engineering/infra-cloudflare"
architecture_notes: "Reusable Terraform modules are consumed by independent stack roots, each with its own backend, provider configuration, variables, and state. GitHub Actions selects affected stacks for parallel plans on pull requests and applies changes on main."
---

## Overview

infra-cloudflare manages Cloudflare hosting, DNS, and deployment infrastructure through Terraform. Shared modules provide reusable building blocks, while independent stacks define the infrastructure for each site or environment.

## 🧭 Stack workflow

~~~mermaid
flowchart LR
  Modules["🧱 Shared Terraform modules"] --> Stacks["📦 Independent stacks"]
  Stacks --> State["🗃️ Isolated state"]
  PR["🔎 Pull request"] --> Plan["🧮 Plan changed stacks"]
  Main["🚀 Merge to main"] --> Apply["☁️ Apply infrastructure"]
  Plan --> Apply
~~~

## Isolation and delivery

Each stack has its own Terraform root and state, limiting the impact of changes across sites. The Makefile provides the standard interface for local Terraform operations.

GitHub Actions plans only stacks affected by a pull request. Changes to shared modules trigger plans across all stacks, and successful changes merged to main are applied through the repository workflow.

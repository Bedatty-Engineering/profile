---
locale: en
translationKey: modules-hub
pathSlug: modules-hub
published_at: "2026-12-10"
updated_at: "2026-12-10"
title: "modules-hub: Shared GitHub Automation"
description: "Reusable GitHub Actions workflows and composite actions for validating, releasing, and maintaining engineering repositories."
seo_title: "modules-hub | Shared GitHub Actions | Lucas Bedatty"
seo_description: "See how modules-hub packages reusable GitHub workflows and composite actions with documented contracts and automated tests."
technologies:
  - GitHub Actions
  - JavaScript
  - Composite Actions
  - Reusable Workflows
  - Node.js
  - YAML
github_link: "https://github.com/Bedatty-Engineering/modules-hub"
architecture_notes: "Consumer repositories call reusable workflows that coordinate jobs, permissions, runners, and secrets. Workflows delegate reusable step sequences to composite actions, while contract tests and caller guides protect and explain the shared interfaces."
---

## Overview

modules-hub is the shared automation layer for Bedatty Engineering repositories. It packages GitHub Actions workflows and composite actions so repositories can use consistent validation, release, and maintenance behavior through a small caller workflow.

## 🧭 Reuse model

~~~mermaid
flowchart LR
  Caller["📄 Repository workflow"] --> Shared["🧭 Reusable workflow"]
  Shared --> Composite["🧩 Composite action"]
  Composite --> Result["✅ Validation, release, or maintenance"]
  Tests["🧪 Contract tests"] -. protect .-> Shared
  Guide["📚 Caller guide"] -. explains .-> Caller
~~~

## Contracts and operation

A caller supplies repository-specific triggers, inputs, and secrets. The reusable workflow owns job orchestration, permissions, runner selection, and conditions. Composite actions package step sequences for a single capability.

The repository documents caller requirements alongside the workflows and keeps contract tests for the shared interfaces. Consumers reference released versions, allowing shared changes to be validated and promoted before repositories adopt them.

modules-hub is designed as an automation foundation rather than a catalog of every repository or workflow. Its focus is the reusable contract between a consumer repository and the shared implementation.

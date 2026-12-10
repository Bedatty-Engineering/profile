---
locale: en
translationKey: context-manager
pathSlug: context-manager
published_at: "2026-12-10"
updated_at: "2026-12-10"
title: "ctx: Ready-to-use Engineering Contexts"
description: "A context manager that prepares AWS, GitHub, environment variables, and optional VPN settings for developers and AI agents."
seo_title: "ctx Context Manager | Lucas Bedatty"
seo_description: "Explore ctx, a CLI for activating reusable engineering contexts across AWS, GitHub, environment variables, VPNs, and AI agent workflows."
technologies:
  - Go
  - AWS CLI
  - GitHub CLI
  - Model Context Protocol
  - Shell Integration
  - TUI
github_link: "https://github.com/Bedatty-Engineering/context-manger"
architecture_notes: "A Go CLI loads named contexts from a local JSON file and prepares provider commands, environment variables, and optional VPN hooks. Shell integration applies changes to the current shell; command and shell execution use the selected context. Its MCP interface supports agent discovery, with context execution gated separately."
---

## Overview

ctx groups the accounts and settings for an engineering environment into a named, reusable context. Instead of repeating setup details for each task, developers can prepare a context once and activate it from the terminal.

A context can select an AWS profile through awsp, choose a GitHub identity through ghp, set environment variables, and run optional VPN connect and disconnect commands. Configuration stays in a local JSON file and can be managed through the guided terminal interface or a code editor.

## 🧭 Context flow

~~~mermaid
flowchart LR
  User["👩‍💻 Developer"] --> CLI["🧩 ctx CLI and TUI"]
  Agent["🤖 Codex or Claude"] --> MCP["🔌 MCP interface"]
  CLI --> Config[("📄 Local context config")]
  MCP --> Config
  Config --> AWS["☁️ AWS profile"]
  Config --> GitHub["🐙 GitHub identity"]
  Config --> Env["🔧 Environment and VPN"]
  AWS --> Session["🚀 Prepared shell or command"]
  GitHub --> Session
  Env --> Session
~~~

## Developer and agent workflows

The CLI can activate a context in the current shell, run one command with its settings, or open an interactive shell. Switching contexts also replaces the environment variables associated with the previous context; clearing the session removes them.

MCP clients can discover configured contexts. Execution is an explicit opt-in, so an agent can navigate available environments without automatically receiving permission to run commands.

## Setup and operations

The interactive menu supports creating, editing, selecting, and deleting contexts. AWS profiles and GitHub accounts can be selected from awsp and ghp when those tools are installed; users can also enter values manually. Configuration can be reviewed with a plan before activation.

ctx is designed to work with existing command-line tools rather than owning their credentials. AWS and GitHub authentication remain managed by the AWS CLI and GitHub CLI, while ctx coordinates which settings are active for a task.

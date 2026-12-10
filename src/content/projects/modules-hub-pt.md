---
locale: pt
translationKey: modules-hub
pathSlug: modules-hub
published_at: "2026-12-10"
updated_at: "2026-12-10"
title: "modules-hub: Automação GitHub Compartilhada"
description: "Workflows reutilizáveis e composite actions do GitHub para validar, publicar releases e manter repositórios de engenharia."
seo_title: "modules-hub | GitHub Actions Compartilhadas | Lucas Bedatty"
seo_description: "Veja como o modules-hub organiza workflows reutilizáveis e composite actions do GitHub com contratos documentados e testes automatizados."
technologies:
  - GitHub Actions
  - JavaScript
  - Composite Actions
  - Reusable Workflows
  - Node.js
  - YAML
github_link: "https://github.com/Bedatty-Engineering/modules-hub"
architecture_notes: "Repositórios consumidores chamam workflows reutilizáveis que coordenam jobs, permissões, runners e secrets. Os workflows delegam sequências de etapas reutilizáveis para composite actions; testes de contrato e guias explicam e protegem essas interfaces compartilhadas."
---

## Visão geral

O modules-hub é a camada de automação compartilhada dos repositórios da Bedatty Engineering. Ele organiza workflows e composite actions do GitHub para que os repositórios usem padrões consistentes de validação, release e manutenção por meio de um workflow chamador pequeno.

## 🧭 Modelo de reutilização

~~~mermaid
flowchart LR
  Caller["📄 Workflow do repositório"] --> Shared["🧭 Workflow reutilizável"]
  Shared --> Composite["🧩 Composite action"]
  Composite --> Result["✅ Validação, release ou manutenção"]
  Tests["🧪 Testes de contrato"] -. protegem .-> Shared
  Guide["📚 Guia do consumidor"] -. explica .-> Caller
~~~

## Contratos e operação

O repositório consumidor define os eventos, entradas e secrets específicos do seu projeto. O workflow reutilizável coordena jobs, permissões, seleção de runners e condições. Composite actions agrupam sequências de etapas para uma capacidade específica.

Os requisitos de cada consumidor são documentados junto dos workflows, e testes de contrato protegem as interfaces compartilhadas. Os consumidores usam versões publicadas, permitindo validar e promover mudanças antes de adotá-las nos repositórios.

O modules-hub funciona como uma base de automação, sem se tornar um catálogo de cada repositório ou workflow. Seu foco é o contrato reutilizável entre o repositório consumidor e a implementação compartilhada.

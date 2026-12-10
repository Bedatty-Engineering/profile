---
locale: pt
translationKey: context-manager
pathSlug: context-manager
published_at: "2026-12-10"
updated_at: "2026-12-10"
title: "ctx: Contextos de Engenharia Prontos para Usar"
description: "Um gerenciador de contextos que prepara AWS, GitHub, variáveis de ambiente e configurações opcionais de VPN para desenvolvedores e agentes de IA."
seo_title: "Gerenciador de Contextos ctx | Lucas Bedatty"
seo_description: "Conheça o ctx, uma CLI para ativar contextos reutilizáveis com AWS, GitHub, variáveis de ambiente, VPN e fluxos para agentes de IA."
technologies:
  - Go
  - AWS CLI
  - GitHub CLI
  - Model Context Protocol
  - Integração com Shell
  - TUI
github_link: "https://github.com/Bedatty-Engineering/context-manger"
architecture_notes: "Uma CLI em Go carrega contextos nomeados de um arquivo JSON local e prepara comandos de provedores, variáveis de ambiente e hooks opcionais de VPN. A integração com o shell aplica mudanças ao shell atual; comandos e shells usam o contexto selecionado. A interface MCP permite descoberta por agentes, com execução de contextos protegida por uma opção separada."
---

## Visão geral

O ctx reúne contas e configurações de um ambiente de engenharia em um contexto nomeado e reutilizável. Em vez de repetir os detalhes de setup a cada tarefa, desenvolvedores podem preparar um contexto uma vez e ativá-lo pelo terminal.

Um contexto pode selecionar um perfil AWS pelo awsp, escolher uma identidade GitHub pelo ghp, definir variáveis de ambiente e executar comandos opcionais para conectar ou desconectar uma VPN. A configuração fica em um arquivo JSON local e pode ser gerenciada pela interface guiada do terminal ou por um editor de código.

## 🧭 Fluxo do contexto

~~~mermaid
flowchart LR
  User["👩‍💻 Desenvolvedor"] --> CLI["🧩 CLI e TUI do ctx"]
  Agent["🤖 Codex ou Claude"] --> MCP["🔌 Interface MCP"]
  CLI --> Config[("📄 Configuração local")]
  MCP --> Config
  Config --> AWS["☁️ Perfil AWS"]
  Config --> GitHub["🐙 Identidade GitHub"]
  Config --> Env["🔧 Ambiente e VPN"]
  AWS --> Session["🚀 Shell ou comando preparado"]
  GitHub --> Session
  Env --> Session
~~~

## Fluxos para pessoas e agentes

A CLI pode ativar um contexto no shell atual, executar um comando com suas configurações ou abrir um shell interativo. Ao trocar de contexto, as variáveis de ambiente do contexto anterior são substituídas; ao limpar a sessão, elas são removidas.

Clientes MCP podem descobrir os contextos configurados. A execução é uma opção explícita, permitindo que um agente navegue pelos ambientes disponíveis sem receber automaticamente permissão para executar comandos.

## Configuração e operação

O menu interativo permite criar, editar, selecionar e remover contextos. Os perfis AWS e as contas GitHub podem ser escolhidos pelo awsp e pelo ghp quando essas ferramentas estão instaladas; também é possível preencher os valores manualmente. Antes da ativação, o usuário pode revisar as ações com um plano.

O ctx foi pensado para trabalhar com ferramentas de linha de comando existentes, sem assumir o controle das credenciais. A autenticação AWS e GitHub continua sob responsabilidade da AWS CLI e do GitHub CLI; o ctx coordena quais configurações ficam ativas para cada tarefa.

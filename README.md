<table><tr>
<td><img src="https://github.com/Bedatty-Engineering.png" alt="Bedatty Engineering" width="80" /></td>
<td><h1>profile</h1><p>Personal portfolio for Lucas Bedatty, built with Astro and deployed as a static site on Cloudflare Workers.</p></td>
</tr></table>

This repository contains the source for [bedatty.com](https://bedatty.com), a Cloud and DevOps engineering portfolio. Project pages are authored as Markdown and rendered into a static site.

## 🧭 How it works

```mermaid
flowchart LR
    Author[✍️ Project Markdown] --> Collection[🗂️ Astro content collection]
    Collection --> Pages[📄 Astro pages]
    Pages --> Build[🏗️ npm run build]
    Build --> Static[📦 Static dist output]
    Static --> Worker[☁️ Cloudflare Worker]
    Worker --> Visitor[🌐 bedatty.com]
```

## 📚 Contents

- [Stack](#-stack)
- [Local development](#-local-development)
- [Content management](#-content-management)
- [Validation](#-validation)
- [Deployment](#-deployment)
- [Notes](#-notes)

## 🧰 Stack

- Astro
- TypeScript
- TailwindCSS
- Markdown content collections

## 💻 Local development

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Build the static site:

```bash
npm run build
```

4. Preview the production build:

```bash
npm run preview
```

`npm run build` also generates the social preview image used by Open Graph and Twitter cards.

## 📝 Content management

### Add a project

Create a markdown file in `src/content/projects/` with this frontmatter shape:

```md
---
locale: en
translationKey: example-project
pathSlug: example-project
published_at: "2026-01-15"
updated_at: "2026-01-15"
title: "Project title"
description: "Short summary"
seo_title: "Project title | Lucas Bedatty"
seo_description: "A concise search result description."
technologies:
  - Go
github_link: "https://github.com/..."
architecture_notes: "Short architectural summary"
---
Project details go here.
```

Keep `published_at` when updating a page and change `updated_at` for content edits. Use ISO dates (`YYYY-MM-DD`). For translated pages, use the same dates and `translationKey` for both locales. The body below the frontmatter becomes the project detail page.

## ✅ Validation

Pull requests targeting `main` run three GitHub Actions workflows:

- `PR Validation`: checks commit and pull request hygiene; auto-approval runs after all checks pass
- `Validation`: installs dependencies, runs `npm run build`, validates `wrangler deploy --dry-run`, and checks required build artifacts
- `Secrets Scan`: runs Gitleaks against the repository history

## 🚀 Releases

Stable releases are created from conventional commits merged into main. Release notes use emoji categories and credit the pull request author beside each change. See [GitHub Releases](https://github.com/Bedatty-Engineering/profile/releases) for published versions.

## 🚀 Deployment

The Astro config is set to `output: "static"` and the Cloudflare Worker serves the generated `dist` directory.

### Cloudflare Worker

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Version command: `npx wrangler versions upload`
- Root directory: `/`

Worker configuration lives in [`wrangler.jsonc`](./wrangler.jsonc).

## ℹ️ Notes

- Styling is dark-mode-first and intentionally minimal.
- Content is markdown-driven to keep maintenance simple.
- JavaScript is kept minimal so the site stays fast and static.

---

<p align="center">
  <a href="https://github.com/Bedatty-Engineering"><strong>Bedatty Engineering</strong></a> — personal projects and experiments<br />
  <sub>Thank you for stopping by.</sub>
</p>

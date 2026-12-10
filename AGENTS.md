<table><tr>
<td><img src="https://github.com/Bedatty-Engineering.png" alt="Bedatty Engineering" width="80" /></td>
<td><h1>AGENTS.md — Lucas Bedatty Portfolio</h1></td>
</tr></table>

Guidelines for AI agents working in this repository.

## README standard

- Keep the README accurate to the current Astro routes, scripts, content schema, and Cloudflare deployment configuration.
- Start with the Bedatty Engineering logo, repository name, and a concise purpose statement. Use badges only for verifiable facts.
- Explain the site flow and provide copyable local development commands near the top.
- Keep a GitHub-compatible Mermaid diagram with relevant emojis when it clarifies content authoring, build, or deployment flow; update it when that flow changes.
- Use a small number of meaningful emojis in headings and Mermaid labels. Keep contents links aligned with GitHub-generated heading anchors.
- Preserve content authoring, validation, deployment, and design guidance while those details remain accurate.

## Project constraints

- Follow the commands and design conventions documented below; `npm run build` is the validation gate because this repository has no test runner.
- Keep personal and site metadata in `src/lib/site.ts`; do not duplicate it in page components.
- Use the existing Astro content collections and Zod schemas for project entries.
- Keep the site static and use the existing Tailwind color tokens and global component classes.
- Keep Cloudflare Worker settings in `wrangler.jsonc`; coordinate changes to the public URL with DNS/deployment configuration.

---

## Project Overview

Static portfolio site for a Senior DevOps / Cloud Engineer. Built with **Astro v7**, **Tailwind CSS v4**, and markdown content collections. Deployed as static output served by a **Cloudflare Worker** for `https://bedatty.com`.

---

## Commands

```bash
npm run dev      # local dev server (http://localhost:4321)
npm run generate:og  # generate the social preview image PNG
npm run build    # generate og-image.png + production build → dist/
npm run preview  # preview the production build locally
```

No test runner is configured. Validate changes by running `npm run build` — a zero-error build is the acceptance gate.

---

## Repository Structure

```
src/
  components/      # Reusable .astro UI components
  content/projects/ # Project entries (.md)
  layouts/         # BaseLayout.astro, PostLayout.astro
  lib/
    site.ts        # All site-level constants (name, links, skills)
  pages/           # File-based routing (.astro, .js)
  styles/
    global.css     # Tailwind layers + global component classes
  content.config.ts  # Zod schemas for content collections
  env.d.ts         # Astro type references
astro.config.mjs   # Astro config (site URL, integrations)
```

---

## Design System

### Custom Color Tokens

| Token    | Hex / Value                     | Use                        |
|----------|---------------------------------|----------------------------|
| `ink`    | `#060816`                       | Page background            |
| `mist`   | `#8D9CB8`                       | Body copy, secondary text  |
| `cloud`  | `#78E6FF`                       | Primary accent, links      |
| `aurora` | `#6EE7B7`                       | Success, availability      |
| `steel`  | `#C7D2FE`                       | Metadata, dates, flags     |
| `line`   | `rgba(148,163,184,0.16)`        | Borders                    |
| `panel`  | `rgba(8,12,29,0.72)`            | Card backgrounds           |

Fonts: `Inter` (sans) and `JetBrains Mono` (mono).

### Global Component Classes

Defined in `src/styles/global.css` — always prefer these over repeating Tailwind chains:

| Class              | Description                                  |
|--------------------|----------------------------------------------|
| `.shell`           | Glass-effect card with border + glow shadow  |
| `.section-title`   | Mono uppercase eyebrow label                 |
| `.section-heading` | Large section heading                        |
| `.copy-muted`      | Muted body paragraph                         |
| `.button-primary`  | Filled CTA button                            |
| `.button-secondary`| Ghost CTA button                             |
| `.prose-cloud`     | Rich text styles for project content          |
| `.panel-card`      | Hover-animated content card                  |
| `.tag-chip`        | Small pill label (technologies, tags)        |
| `.terminal-*`      | Terminal UI component classes                |

---

## Conventions

### Site Metadata
All personal data and site metadata (name, email, GitHub, LinkedIn, descriptions, OG image metadata, skill groups) lives in `src/lib/site.ts`. **Never hardcode** these values in components or pages — always import from `site.ts`.

### Content Collections
- Collections are declared in `src/content.config.ts` with Zod schemas.
- Fetch project entries with `getCollection("projects")` — never read markdown files directly.
- Projects schema requires `published_at` and `updated_at` (`YYYY-MM-DD`), `title`, `description`, `seo_title`, `seo_description`, `technologies[]`, and `architecture_notes`; repository and demo links are optional.

### Astro Components
- Type component props with `interface Props` in the frontmatter fence.
- Frontmatter order: imports → data fetching → derived values.
- Dynamic routes (`[slug].astro`) must export `getStaticPaths()`.
- Dynamic project links should use trailing slashes: `/projects/${project.id}/`.
- Current static page navigation in the repo uses the existing top-level path style (`/about`, `/projects`, `/contact`).

### TypeScript
- Use TypeScript for logic files by default.
- `astro.config.mjs` and `tailwind.config.mjs` are intentionally `.mjs` — leave them as is.

### Styling
- Use Tailwind utility classes for layout and spacing.
- Use global component classes (above) for recurring UI patterns.
- Do **not** add arbitrary colors — use only the defined token palette.
- Dark-only site — no light mode support needed.

---

## Content Guidelines

### Adding a Project
Create `src/content/projects/<slug>.md` with valid frontmatter:
```yaml
---
locale: en
translationKey: example-project
pathSlug: example-project
published_at: "2026-01-15"
updated_at: "2026-01-15"
title: "Project Name"
description: "What it does and why it matters"
seo_title: "Project Name | Lucas Bedatty"
seo_description: "A concise search result description."
technologies: ["EKS", "Karpenter", "Terraform"]
github_link: "https://github.com/Bedatty-Engineering/..."
architecture_notes: "Key design decisions and trade-offs"
---
```

Keep `published_at` unchanged after the project page first appears on the site. Update `updated_at` when its content changes; the two dates may be equal on initial publication. Use matching dates and `translationKey` for both locales.

### Adding a New Page
Create `src/pages/<name>.astro`. Wrap content with `<BaseLayout>` and pass `title` and `description` props.

### Validation And CI
- Pull requests to `main` run `.github/workflows/validate.yml`, `.github/workflows/validation.yml`, and `.github/workflows/secrets-scan.yml`.
- `validate.yml` runs shared PR hygiene and auto-approval; `validation.yml` installs dependencies, builds the site, runs a Wrangler dry-run, and checks required artifacts.
- `secrets-scan.yml` runs Gitleaks against the repository history.

### Deploy
- Cloudflare deployment config lives in `wrangler.jsonc`.
- The Worker serves static assets from `./dist`.
- When Cloudflare Git integration is used, the expected commands are:
```bash
npm run build
npx wrangler deploy
```

---

## What to Avoid

- Do not install UI component libraries (shadcn, daisyUI, etc.) — the design system is custom.
- Do not add client-side JavaScript frameworks (React, Vue, Svelte) — this is an Astro-only project.
- Do not add a database or server-side API routes — the site is fully static.
- Do not modify `astro.config.mjs` site URL without updating DNS/deployment config.
- Do not create new Tailwind arbitrary color values — extend `tailwind.config.mjs` tokens instead.

## README footer

- End the repository README with the shared Bedatty Engineering footer from [the organization README](https://github.com/Bedatty-Engineering/.github/blob/main/README.md). Keep it identical across repositories.
- Do not add a separate `Credits` section just to repeat Bedatty Engineering ownership or maintainer attribution. Keep license and copyright notices in their own section.

## Workflow naming

- Put repository maintenance in `.github/workflows/routine.yml`, including labels, stale item handling, merged-branch cleanup, and manual backmerge when the repository uses backmerge lanes.
- Keep this file as a thin caller of `modules-hub` at the repository tier.
- Do not name consumer workflows `self-*`; that prefix is reserved for `modules-hub` internal entrypoints. Name other workflows after their purpose.


## Release workflow

- Keep stable semantic release and changelog handling together in .github/workflows/release.yml, calling modules-hub reusable workflows at tier-1.
- Enable the shared Node.js build in that release workflow when package.json defines a production build; keep the Node version explicit.
- Use conventional commit messages. Release notes use emoji categories and credit the pull request author beside each change.
- Keep pull request auto-approval as a job in .github/workflows/validate.yml; do not create a separate auto-approval workflow.

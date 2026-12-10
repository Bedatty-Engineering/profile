import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}, "Expected a valid YYYY-MM-DD date.");

const projects = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
  schema: z.object({
    locale: z.enum(["en", "pt"]),
    translationKey: z.string(),
    pathSlug: z.string(),
    published_at: isoDate,
    updated_at: isoDate,
    title: z.string(),
    description: z.string(),
    seo_title: z.string(),
    seo_description: z.string(),
    schema_type: z.enum(["SoftwareSourceCode", "Organization"]).default("SoftwareSourceCode"),
    schema_name: z.string().optional(),
    technologies: z.array(z.string()),
    github_link: z.string().url().optional(),
    demo_link: z.string().url().optional(),
    architecture_notes: z.string()
  }).refine((project) => project.updated_at >= project.published_at, {
    path: ["updated_at"],
    message: "The last-edited date must not be earlier than the publication date."
  })
});

export const collections = { projects };

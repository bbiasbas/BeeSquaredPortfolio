import { z } from "zod";

const isoDate = z.iso.date();
// A project's own colour, one per theme: six-digit hex only.
const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i);
// These land in hrefs, so nothing but http(s): no javascript: or data: links.
const webUrl = z.url({ protocol: /^https?$/ });

export const ProjectFrontmatter = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  summary: z.string().min(1),
  date: isoDate,
  status: z.enum(["draft", "in-progress", "complete"]),
  tags: z.array(z.string()),
  tools: z.array(z.string()),
  dataSources: z.array(z.string()),
  repoUrl: webUrl,
  liveUrl: webUrl.optional(),
  datasetUrl: webUrl.optional(),
  heroChart: z.string().min(1),
  overview: z.string().min(1).optional(),
  color: z.object({ light: hexColor, dark: hexColor }),
});
export type ProjectFrontmatter = z.infer<typeof ProjectFrontmatter>;
export type Project = ProjectFrontmatter & { body: string };

export const HotSauce = z.object({
  name: z.string().min(1),
  maker: z.string().min(1),
  pepper: z.string().min(1),
  heat: z.number().int().min(1).max(10),
  rating: z.number().min(1).max(10),
  scoville: z.number().optional(),
  tried: isoDate,
  notes: z.string().optional(),
});
export type HotSauce = z.infer<typeof HotSauce>;

export const GalleryPhoto = z.object({
  file: z.string().min(1), // key inside R2
  alt: z.string().min(1),
  caption: z.string().optional(),
  sport: z.string().min(1),
  date: isoDate,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export type GalleryPhoto = z.infer<typeof GalleryPhoto>;

/** Parse with zod or throw `<file>: <field> <message>` for the first issue. */
export function parseOrThrow<T>(schema: z.ZodType<T>, data: unknown, file: string): T {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  const issue = r.error.issues[0];
  throw new Error(`${file}: ${issue.path.join(".")} ${issue.message}`);
}

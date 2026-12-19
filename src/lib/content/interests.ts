import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { GalleryPhoto, HotSauce, parseOrThrow } from "./schemas";

const defaultDir = () => path.join(process.cwd(), "content/interests");

function load<T>(schema: z.ZodType<T>, file: string, dir: string): T[] {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
  } catch (e) {
    throw new Error(`${file}: ${(e as Error).message}`);
  }
  return parseOrThrow(z.array(schema), raw, file);
}

export function getHotSauces(dir = defaultDir()): HotSauce[] {
  return load(HotSauce, "hot-sauce.json", dir).sort((a, b) => b.rating - a.rating);
}

export function getSportsGallery(dir = defaultDir()): GalleryPhoto[] {
  return load(GalleryPhoto, "sports-gallery.json", dir).sort((a, b) => b.date.localeCompare(a.date));
}

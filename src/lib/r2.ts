export function r2Url(file: string): string {
  const base = process.env.NEXT_PUBLIC_R2_BASE_URL;
  if (!base) {
    if (process.env.NODE_ENV === "production") throw new Error("NEXT_PUBLIC_R2_BASE_URL is not set");
    return `/${file.replace(/^\/+/, "")}`;
  }
  return `${base.replace(/\/+$/, "")}/${file.replace(/^\/+/, "")}`;
}

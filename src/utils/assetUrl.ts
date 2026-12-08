/** Resolves a public/ asset against Vite's base path (root locally, repo path on Pages). */
export function assetUrl(path: string): string {
  if (!path.startsWith('/')) return path;
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}${path}`;
}

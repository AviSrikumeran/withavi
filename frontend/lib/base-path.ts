const PATH = /^\/[A-Za-z0-9._~-]+(?:\/[A-Za-z0-9._~-]+)*$/;

export function pagesBasePath(raw = process.env.NEXT_PUBLIC_BASE_PATH ?? process.env.BASE_PATH ?? ""): string {
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed === "/") return "";
  const prefixed = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const path = prefixed.replace(/\/+$/, "");
  if (!PATH.test(path)) {
    throw new Error(`BASE_PATH must be a site path like /withavi. Got ${JSON.stringify(raw)}.`);
  }
  return path;
}

export function withBase(path: string, base = pagesBasePath()): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  return `${base}${path}`;
}

export function safePath(path: string | null): string {
  return path && /^\/(?![/\\])/.test(path) ? path : '/desk';
}

export function isLocalImage(src: string): boolean {
  return /^\/(?![/\\]|api\/)/.test(src);
}

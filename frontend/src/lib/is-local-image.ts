export function isLocalImage(src: string): boolean {
  return /^\/(?![/\\])/.test(src);
}

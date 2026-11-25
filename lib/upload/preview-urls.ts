// localStorage can't hold binaries, so files dropped this session keep an in-memory
// object URL for preview and download. gone on reload, like the real content
const urls = new Map<string, string>();

export function rememberBlob(nodeId: string, blob: Blob): void {
  const previous = urls.get(nodeId);
  if (previous) URL.revokeObjectURL(previous);
  urls.set(nodeId, URL.createObjectURL(blob));
}

export function blobUrlOf(nodeId: string): string | undefined {
  return urls.get(nodeId);
}

import type { ArchiveEntry } from "./detect.ts";

/** `showDirectoryPicker` is Chromium-only and not in TypeScript's DOM lib yet. */
declare global {
  interface Window {
    showDirectoryPicker?: (options?: {
      id?: string;
      mode?: "read" | "readwrite";
    }) => Promise<FileSystemDirectoryHandle>;
  }
}

/**
 * Names come from the archive, so they are treated as untrusted text. Drop
 * absolute, traversal and Windows drive prefixes before they reach the disk.
 */
export function safeEntryPath(path: string): string {
  const segments = path.replace(/\\/g, "/").split("/").filter(Boolean);
  if (/^[A-Za-z]:$/.test(segments[0] ?? "")) segments.shift();
  return segments.filter((segment) => segment !== "." && segment !== "..").join("/") || "file";
}

export function entryFilename(path: string): string {
  const segments = safeEntryPath(path).split("/");
  return segments[segments.length - 1] || "file";
}

interface DirectoryLike {
  getDirectoryHandle(name: string, options?: FileSystemGetDirectoryOptions): Promise<DirectoryLike>;
  getFileHandle(name: string, options?: FileSystemGetFileOptions): Promise<FileLike>;
}
interface FileLike {
  createWritable(): Promise<WritableLike>;
}
interface WritableLike {
  write(data: Uint8Array): Promise<void>;
  close(): Promise<void>;
  abort?(): Promise<void>;
}

function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadEntry(entry: ArchiveEntry): Promise<void> {
  if (entry.directory) return;
  const bytes = await entry.read();
  if (!bytes) throw new Error("That entry has no readable content");
  saveBlob(new Blob([new Uint8Array(bytes)], { type: "application/octet-stream" }), entryFilename(entry.path));
}

/** Writes entries as real files and folders under a picked directory. */
export async function writeUnpackedFolder(root: DirectoryLike, entries: ArchiveEntry[]): Promise<number> {
  let written = 0;
  for (const entry of entries) {
    const parts = safeEntryPath(entry.path).split("/");
    let directory = root;
    for (const part of parts.slice(0, -1)) {
      directory = await directory.getDirectoryHandle(part, { create: true });
    }
    if (entry.directory) continue;
    const bytes = await entry.read();
    if (!bytes) continue;
    const handle = await directory.getFileHandle(parts[parts.length - 1], { create: true });
    const writable = await handle.createWritable();
    try {
      await writable.write(new Uint8Array(bytes));
      await writable.close();
      written++;
    } catch (error) {
      await writable.abort?.();
      throw error;
    }
  }
  return written;
}

/** Must be called straight from the click so the browser grants the picker. */
export async function saveUnpackedFolder(entries: ArchiveEntry[]): Promise<number | null> {
  if (!window.showDirectoryPicker) return null;
  const root = await window.showDirectoryPicker({ id: "utw-archive", mode: "readwrite" });
  return writeUnpackedFolder(root as unknown as DirectoryLike, entries);
}

/** Fallback for browsers without directory picking: plain, unzipped files. */
export async function downloadFiles(entries: ArchiveEntry[]): Promise<number> {
  let written = 0;
  for (const entry of entries) {
    if (entry.directory) continue;
    const bytes = await entry.read();
    if (!bytes) continue;
    saveBlob(new Blob([new Uint8Array(bytes)], { type: "application/octet-stream" }), entryFilename(entry.path));
    written++;
    await new Promise((resolve) => window.setTimeout(resolve, 150));
  }
  return written;
}

export function canSaveFolder(): boolean {
  return typeof window !== "undefined" && typeof window.showDirectoryPicker === "function";
}

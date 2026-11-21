import assert from "node:assert/strict";
import { strToU8 } from "fflate";
import { test } from "node:test";
import type { ArchiveEntry } from "./detect.ts";
import { entryFilename, safeEntryPath, writeUnpackedFolder } from "./download.ts";

function member(path: string, text: string, directory = false): ArchiveEntry {
  const bytes = strToU8(text);
  return {
    path,
    size: bytes.length,
    compressedSize: bytes.length,
    directory,
    read: async () => (directory ? null : bytes),
  };
}

class FakeWritable {
  file: FakeFile;
  constructor(file: FakeFile) {
    this.file = file;
  }
  async write(data: Uint8Array): Promise<void> {
    this.file.bytes = new Uint8Array(data);
  }
  async close(): Promise<void> {}
}

class FakeFile {
  bytes = new Uint8Array(0);
  async createWritable(): Promise<FakeWritable> {
    return new FakeWritable(this);
  }
}

class FakeDirectory {
  readonly directories = new Map<string, FakeDirectory>();
  readonly files = new Map<string, FakeFile>();
  async getDirectoryHandle(name: string): Promise<FakeDirectory> {
    let child = this.directories.get(name);
    if (!child) {
      child = new FakeDirectory();
      this.directories.set(name, child);
    }
    return child;
  }
  async getFileHandle(name: string): Promise<FakeFile> {
    let file = this.files.get(name);
    if (!file) {
      file = new FakeFile();
      this.files.set(name, file);
    }
    return file;
  }
}

test("names are reduced to safe basenames for single-file downloads", () => {
  assert.equal(entryFilename("folder/notes.txt"), "notes.txt");
  assert.equal(entryFilename("../evil.txt"), "evil.txt");
  assert.equal(entryFilename("C:\\tmp\\payload.bin"), "payload.bin");
  assert.equal(entryFilename("folder/"), "folder");
});

test("unpacking writes real files into nested folders", async () => {
  const root = new FakeDirectory();
  const count = await writeUnpackedFolder(root, [
    member("package/", "", true),
    member("package/README.md", "hello"),
    member("package/src/index.ts", "export const ok = true;"),
  ]);
  assert.equal(count, 2);
  assert.ok(root.directories.has("package"));
  assert.ok(root.directories.get("package")!.directories.has("src"));
  assert.equal(new TextDecoder().decode(root.directories.get("package")!.files.get("README.md")!.bytes), "hello");
  assert.equal(
    new TextDecoder().decode(root.directories.get("package")!.directories.get("src")!.files.get("index.ts")!.bytes),
    "export const ok = true;",
  );
});

test("unpacking neutralises traversal and absolute paths", async () => {
  assert.equal(safeEntryPath("../outside/file.txt"), "outside/file.txt");
  assert.equal(safeEntryPath("/etc/passwd"), "etc/passwd");
  assert.equal(safeEntryPath("C:\\Windows\\system32\\drivers\\etc\\hosts"), "Windows/system32/drivers/etc/hosts");
  assert.equal(safeEntryPath("../../"), "file");
  const root = new FakeDirectory();
  await writeUnpackedFolder(root, [member("../evil.txt", "not written outside")]);
  assert.equal(root.files.size, 1);
  assert.equal(root.directories.size, 0);
  assert.equal(new TextDecoder().decode(root.files.get("evil.txt")!.bytes), "not written outside");
});

test("an archive of only directories writes nothing", async () => {
  const root = new FakeDirectory();
  assert.equal(await writeUnpackedFolder(root, [member("folder/", "", true)]), 0);
  assert.equal(root.directories.size, 0);
  assert.equal(root.files.size, 0);
});

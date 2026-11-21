<script lang="ts">
  import type { ArchiveEntry } from "../archive/detect.ts";
  import { canSaveFolder } from "../archive/download.ts";
  import ArchiveTree from "./ArchiveTree.svelte";

  interface Props {
    name: string;
    entries: ArchiveEntry[];
    selectedEntry: ArchiveEntry | null;
    previewText: string | null;
    onSelect: (entry: ArchiveEntry) => void;
    onDownload: (entry: ArchiveEntry) => void;
    onSaveAll: () => void;
    onUnpackPreview: () => void;
    onCopy: (text: string, message: string) => void;
    onClose: () => void;
  }
  let {
    name,
    entries,
    selectedEntry,
    previewText,
    onSelect,
    onDownload,
    onSaveAll,
    onUnpackPreview,
    onCopy,
    onClose,
  }: Props = $props();
</script>

<div class="archive-view">
  <div class="section-head">
    <h3>{name} · {entries.length} entries</h3>
    <div class="actions">
      <button
        class="btn small"
        onclick={onSaveAll}
        title={canSaveFolder()
          ? "Write the files and folders into a directory you choose"
          : "Your browser cannot save folders; files download one by one instead"}
      >
        {canSaveFolder() ? "Save unpacked folder…" : "Download files"}
      </button>
      <button class="btn small" onclick={onClose}>Close archive</button>
    </div>
  </div>
  <ArchiveTree {entries} onSelect={onSelect} />
  {#if selectedEntry && !selectedEntry.directory}
    <div class="archive-preview">
      <div class="section-head">
        <h3>{selectedEntry.path}</h3>
        <div class="actions">
          <button class="btn small" onclick={() => onDownload(selectedEntry)}>Download</button>
          {#if previewText !== null}
            <button class="btn small" onclick={onUnpackPreview}>Unpack this</button>
            <button class="btn small" onclick={() => onCopy(previewText ?? "", "Copied text")}>Copy</button>
          {/if}
        </div>
      </div>
      {#if previewText !== null}
        <pre class="text-out">{previewText}</pre>
      {:else}
        <p class="muted small">This file is binary or could not be shown as text. Download it to open it locally.</p>
      {/if}
    </div>
  {/if}
</div>

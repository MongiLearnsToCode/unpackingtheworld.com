<script lang="ts">
  import PublicPage from "./lib/components/PublicPage.svelte";
  import { getPublicPage } from "./lib/public-content.ts";
  const page = getPublicPage(typeof location === "undefined" ? "" : location.pathname);
</script>
{#if page}<PublicPage {page} />{/if}

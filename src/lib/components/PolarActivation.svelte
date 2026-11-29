<script lang="ts">
  import { activateToken } from "../entitlements.ts";
  import { POLAR_CUSTOMER_PORTAL_URL } from "../pricing.ts";

  let { onactivated }: { onactivated: () => void } = $props();
  let key = $state("");
  let busy = $state(false);
  let error = $state("");

  async function activate(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
    busy = true;
    error = "";
    try {
      const response = await fetch("/api/polar/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: key.trim() }),
      });
      const data = await response.json() as { token?: string; error?: string };
      if (!response.ok) throw new Error(data.error || "Activation failed. Please try again.");
      if (!data.token || !(await activateToken(data.token))) throw new Error("Could not verify your license. Please contact support@unpackingtheworld.com.");
      key = "";
      onactivated();
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Could not activate. Check your connection and try again.";
    } finally {
      busy = false;
    }
  }
</script>

<section class="license-section" aria-labelledby="polar-activation-title">
  <h2 id="polar-activation-title">Activate a Polar purchase</h2>
  <p class="muted">Copy your Pro license key from your Polar purchases, then activate it here. Use the same key on your own browsers and devices.</p>
  <form class="polar-activation" onsubmit={activate}>
    <label for="polar-license-key">Pro license key</label>
    <input id="polar-license-key" type="password" bind:value={key} required maxlength="200" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="Paste your Polar license key" disabled={busy} />
    <button class="btn solid" type="submit" disabled={busy || !key.trim()}>{busy ? "Activating…" : "Activate Pro"}</button>
  </form>
  {#if busy}<p role="status">Checking your license…</p>{/if}
  {#if error}<p class="bad-text" role="alert">{error}</p>{/if}
  <a class="link" href={POLAR_CUSTOMER_PORTAL_URL} target="_blank" rel="noopener noreferrer">Find my key in Polar purchases</a>
  <p class="muted small">Cleared browser data or changed devices? Sign in to Polar with your purchase email and copy your key again. No separate unpacking_the_world account is needed. Only your license key is sent for activation; your decoding input stays in this tab.</p>
</section>

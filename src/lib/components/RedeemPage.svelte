<script lang="ts">
  import { onMount } from "svelte";
  import { activateToken, entitlementState, checkStatusOnline, loadEntitlements } from "../entitlements.ts";

  import PolarActivation from "./PolarActivation.svelte";
  import { POLAR_CUSTOMER_PORTAL_URL } from "../pricing.ts";
  import ProPurchase from "./ProPurchase.svelte";
  import { APPSUMO_PRODUCTS_URL } from "../pricing.ts";
  let { purchase = false }: { purchase?: boolean } = $props();

  /** Marks this browser as the one that started the AppSumo sign-in. */
  async function prepareSignIn(event: MouseEvent) {
    event.preventDefault();
    status = "working";
    activity = pendingCode ? "Completing activation…" : "Opening your AppSumo purchases…";
    try {
      // Wait until the browser has its sign-in cookie before leaving the tool.
      const response = await fetch("/api/appsumo/start", { method: "POST" });
      if (!response.ok) throw new Error("Could not start sign-in");
      if (pendingCode) {
        const callback = new URL("/api/appsumo/oauth", location.origin);
        callback.searchParams.set("code", pendingCode);
        window.location.assign(callback.toString());
      } else {
        window.location.assign(APPSUMO_PRODUCTS_URL);
      }
    } catch {
      status = "error";
      message = "Could not open the activation flow. Please try again.";
    }
  }

  type Status = "idle" | "working" | "done" | "error";
  let status = $state<Status>("idle");
  let message = $state("");
  let feedback = $state("");
  let activity = $state("Activating Pro…");
  let pendingCode = $state("");
  let polarReturn = $state(false);

  onMount(async () => {
    const reviewKey = location.hash.startsWith("#review=") ? location.hash.slice(8) : "";
    if (reviewKey) {
      history.replaceState(null, "", `${location.pathname}#redeem`);
      status = "working";
      activity = "Opening Pro review access…";
      try {
        const response = await fetch("/api/review/access", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: reviewKey }) });
        const data = await response.json() as { token?: string };
        if (!response.ok || !data.token || !(await activateToken(data.token))) throw new Error();
        status = "done";
      } catch {
        status = "error";
        message = "Review access could not be opened. Please contact support@unpackingtheworld.com for a fresh review link.";
      }
      return;
    }
    await loadEntitlements();
    const params = new URLSearchParams(location.search);
    polarReturn = params.get("purchase") === "polar";
    if (polarReturn) history.replaceState(null, "", `${location.pathname}#redeem`);
    pendingCode = params.get("activate_code") ?? "";
    if (pendingCode) {
      history.replaceState(null, "", `${location.pathname}#redeem`);
      return;
    }
    if (params.get("error") === "inactive") {
      status = "error";
      message = "We could not confirm an active license. Check the license in your AppSumo purchases. If you just activated it, wait a moment and try again.";
      history.replaceState(null, "", `${location.pathname}#redeem`);
      return;
    }
    const code = params.get("code");
    if (!code) return;
    history.replaceState(null, "", `${location.pathname}#redeem`);
    status = "working";
    try {
      const response = await fetch("/api/license/exchange", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!response.ok) throw new Error("Exchange failed");
      const data = (await response.json()) as { token?: string };
      if (!data.token || !(await activateToken(data.token))) throw new Error("Invalid token");
      status = "done";
      history.replaceState(null, "", `${location.pathname}#redeem`);
    } catch {
      status = "error";
      message = "Activation could not be completed. Open your AppSumo purchase and choose Activate again to get a fresh authorization.";
    }
  });
</script>

<section class="redeem" aria-labelledby="redeem-title">
  <div class="redeem-card">
    <h1 id="redeem-title" class="big">{status === "done" && $entitlementState.tier === "pro"
      ? ($entitlementState.source === "review" ? "Welcome to Pro review" : "Welcome to your Pro plan")
      : (purchase && $entitlementState.tier !== "pro" ? "Get Pro" : "License & activation")}</h1>
    {#if $entitlementState.tier === "pro"}
      {#if status === "done"}
        <p class="good-text" role="status">{ $entitlementState.source === "review" ? "Your Pro review access is ready." : $entitlementState.source === "polar" ? "Your Polar license is activated." : "Your AppSumo license is activated." } All Pro tools are ready to use.</p>
        <p class="muted">Inspect certificates, explain cron schedules, explore archives and follow nested encodings. While Pro is active in this browser, the header badge links to your access details.</p>
      {:else}
        <p class="good-text" role="status">Pro active — all Pro tools are unlocked.</p>
      {/if}
      {#if $entitlementState.source === "review"}
        <p class="muted">Pro review access. All Pro tools are available for testing. This access expires and is separate from an AppSumo purchase.</p>
      {:else if $entitlementState.source === "polar"}
        <p class="muted">Pro Direct · One-time purchase for one person, across your own browsers and devices. To restore access after clearing browser data, activate your Polar key again.</p>
        <a class="link" href={POLAR_CUSTOMER_PORTAL_URL} target="_blank" rel="noopener noreferrer">Manage purchase or recover my license key</a>
      {:else}
        <p class="muted">Pro Lifetime · Access is specific to this browser. If you switch browsers or clear site data, you may need to activate again.</p>
      {/if}
      <p class="muted small">Access can be saved between visits when browser storage is available. Clearing site data or ending a private-browsing session can remove it.</p>
      <p class="muted">Last successful access check: {new Date($entitlementState.lastOnlineCheck).toLocaleString()}</p>
      <button class="btn" disabled={status === "working"} onclick={async () => {
        status = "working";
        activity = "Checking Pro access…";
        const result = await checkStatusOnline();
        feedback = result === "active" ? "Pro access confirmed."
          : result === "inactive" ? "This access is no longer active."
          : "Could not check access online. Please try again when connected.";
        status = "idle";
      }}>Check access now</button>
      <a class="btn solid" href="/app">{status === "done" ? "Start using Pro" : "Open Pro tools"}</a>
      <p class="muted">Try Pro: open the tool and paste <code>0 9 * * 1-5</code> to see its cron schedule, or drop a ZIP file to inspect its contents.</p>
    {:else if pendingCode}
      <p class="muted">Continue with the authorization returned by AppSumo. We will check your license before enabling Pro. Pasted text and dropped files are processed locally.</p>
      <button class="btn" disabled={status === "working"} onclick={prepareSignIn}>Activate Pro in this browser</button>
    {:else}
      {#if polarReturn}<p role="status">Back from Polar? Copy your license key from Polar purchases and activate it below. Returning from checkout alone does not activate Pro.</p>{/if}
      {#if purchase && !polarReturn}<ProPurchase />{/if}
      <PolarActivation onactivated={() => { status = "done"; feedback = ""; }} />
      <section class="license-section" aria-labelledby="activation-title">
        <h2 id="activation-title">Already purchased on AppSumo?</h2>
        <p class="muted">Activate the license you already own. No code to paste and no separate product account to create.</p>
        <ol>
          <li>Sign in to the AppSumo account you used to buy unpacking_the_world.</li>
          <li>Under Products, find unpacking_the_world and choose Activate (or Actions → Redemption information → Activate now).</li>
          <li>Authorize your license. AppSumo returns you here; choose Activate Pro in this browser if prompted.</li>
          <li>After activation, select Start using Pro. On later visits, select Open Pro tools from the license dashboard.</li>
        </ol>
        <a class="btn" href={APPSUMO_PRODUCTS_URL} onclick={prepareSignIn}>Open my AppSumo purchases</a>
        <p class="muted small">No purchase listed? Check that you signed in with the account used at checkout. AppSumo’s Products page lists purchases you already own. To buy Pro, use the separate Get Pro on AppSumo link.</p>
        <p class="muted small">If your receipt shows a purchase but it is missing, contact <a class="link" href="mailto:support@appsumo.com">AppSumo support</a>. For activation errors, contact <a class="link" href="mailto:support@unpackingtheworld.com">our support</a>.</p>
      </section>
      {#if !purchase}<ProPurchase />{/if}
      <p class="muted small">Pro access is saved in this browser when local storage is available. Clearing site data or ending a private-browsing session can remove it. Open License & activation, or the Pro badge when active, to view your access.</p>
    {/if}
    {#if status === "working"}<p role="status">{activity}</p>{/if}
    {#if feedback}<p role="status">{feedback}</p>{/if}
    {#if status === "error"}<p class="bad-text" role="alert">{message}</p>{/if}
    <a class="link" href="/app">Back to the tool</a>
  </div>
</section>

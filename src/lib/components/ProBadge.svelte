<script lang="ts">
  import { entitlementState } from "../entitlements.ts";
</script>

{#if $entitlementState.tier === "pro" && !$entitlementState.revoked}
  <a class="pro-status-badge" href="/app#redeem" aria-label={$entitlementState.source === "review" ? "Pro review access active. View license status" : "Pro plan active. View license status"}>
    <span class="pro-status-dot" aria-hidden="true"></span>
    {$entitlementState.source === "review" ? "Pro · Review" : "Pro · Active"}
  </a>
{/if}

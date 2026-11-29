<script lang="ts">
  import { APPSUMO_LISTING_URL, APPSUMO_PRICE_USD, DIRECT_PRICE_USD, DIRECT_CHECKOUT_URL } from "../pricing.ts";
</script>

<section class="license-section" aria-labelledby="purchase-title">
  <h2 id="purchase-title">Get Pro — pay once</h2>
  <p class="muted">Pro adds X.509 certificate parsing, cron explanations and next runs, User-Agent parsing, header and cookie inspection, ZIP/TAR/TAR.GZ previews, nested unpacking and optional local history.</p>
  <p class="muted">Pro Direct: ${DIRECT_PRICE_USD} USD one-time, plus applicable tax. All Pro tools, unlimited local use within safety limits, and future improvements to these tools. One person, across your own browsers and devices. No subscription.</p>
  <a class="btn solid" href={DIRECT_CHECKOUT_URL}>Buy Pro for ${DIRECT_PRICE_USD} via Polar</a>
  <p class="muted small">After checkout, copy your license key from Polar purchases and activate it below. Keep your key to restore access if you clear browser data.</p>
  <p class="muted small">Also available on AppSumo. Pro Lifetime: ${APPSUMO_PRICE_USD} one-time. Check AppSumo for current pricing and purchase details. After purchase, follow the activation instructions on this page.</p>
  <a class="link" href={APPSUMO_LISTING_URL}>Get Pro on AppSumo</a>
</section>

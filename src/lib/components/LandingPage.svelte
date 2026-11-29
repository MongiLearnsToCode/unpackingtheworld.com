<script lang="ts">
  import { onMount } from "svelte";
  import ProBadge from "./ProBadge.svelte";
  import { FORMAT_PAGES } from "../public-routes.ts";
  import { loadEntitlements, checkStatusOnline } from "../entitlements.ts";
  import { FEATURES } from "../entitlements.ts";
  import { APPSUMO_PRICE_USD, APPSUMO_LISTING_URL, DIRECT_PRICE_USD, DIRECT_CHECKOUT_URL } from "../pricing.ts";
  import { LEGAL } from "../legal.ts";
  import { FORMAT_IDS } from "../format-catalog.ts";

  onMount(() => { void loadEntitlements().then(() => void checkStatusOnline()); });
  const formats = FORMAT_IDS.map(id => ({ id, ...FEATURES[id] }));
  const freeFeatures = formats.filter(format => format.tier === "free");
  const proFeatures = Object.values(FEATURES).filter(feature => feature.tier === "pro");
  const faq = LEGAL.faq.sections;
</script>

<div class="landing">
  <a class="skip-link" href="#content">Skip to content</a>
  <header class="landing-nav">
    <a class="brand" href="/"><span class="logo" aria-hidden="true">📦</span> unpacking_the_world</a>
    <nav aria-label="Landing sections">
      <a href="/tools">Tools</a>
      <a href="/security">Privacy &amp; security</a>
      <a href="#pricing">Pricing</a>
      <a href="#questions">FAQ</a>
    </nav>
    <ProBadge />
    <a class="btn solid" href="/app">Open the tool</a>
  </header>

  <main id="content">
    <section class="hero">
      <div class="hero-copy">
        <h1>
          Private developer tools.<br />
          <span class="hero-rotator">
            <span class="hero-rotator-track">
              <span>See everything.</span>
              <span class="muted">Upload nothing.</span>
            </span>
          </span>
        </h1>
        <p class="lede">unpacking_the_world is a browser-based developer tool for decoding and inspecting technical data. Paste JWTs, private keys, certificates, cron expressions, headers, timestamps or UUIDs, or drop an archive. Everything is processed locally on your device.</p>
        <div class="hero-actions">
          <a class="btn solid" href="/app">Open the tool</a>
          <a class="btn" href="#formats">See the formats</a>
        </div>
        <p class="micro muted">No sign-up. No analytics. Nothing you paste leaves this tab.</p>
      </div>

      <div class="hero-demo" aria-label="Example decoded JWT">
        <div class="demo-bar"><span class="dot red"></span><span class="dot amber"></span><span class="dot green"></span><span class="demo-url">unpackingtheworld.com/app</span></div>
        <div class="demo-body">
          <span class="detected-chip">Detected: JWT</span>
            <div class="headline" data-tone="info">JWT decoded; signature not verified</div>
            <ul class="flags">
              <li data-tone="good"><span class="dot" aria-hidden="true"></span>Signature algorithm: HS256</li>
              <li data-tone="good"><span class="dot" aria-hidden="true"></span>Claims readable without the key</li>
              <li data-tone="info"><span class="dot" aria-hidden="true"></span>Nothing sent over the network</li>
            </ul>
            <dl class="fields">
              <dt>Issuer</dt><dd class="mono">https://auth.example.com</dd>
              <dt>Subject</dt><dd class="mono">user_8f3a21</dd>
              <dt>Audience</dt><dd class="mono">api.example.com</dd>
            </dl>
          <div class="demo-foot mono">header · payload · signature</div>
        </div>
      </div>
    </section>

    <section class="proof" aria-label="Product facts">
      <div><strong>0</strong><span>bytes of your input uploaded</span></div>
      <div><strong>{formats.length}</strong><span>formats detected automatically</span></div>
      <div><strong>0</strong><span>trackers, ads or third-party scripts</span></div>
      <div><strong>7 days</strong><span>offline Pro grace period</span></div>
    </section>

    <section class="section landing-split" id="privacy-first">
      <div>
        <h2>Privacy is the feature, not a settings page.</h2>
        <p class="muted">A production token or private key is the last thing you should paste into an unfamiliar website. Here, decoding happens in the tab you are looking at. There is no submit button because there is nowhere to submit to.</p>
        <a class="link" href="/app">Try it with a sample</a>
      </div>
      <ul class="check-list">
        <li><span aria-hidden="true">✓</span> No network request contains pasted input</li>
        <li><span aria-hidden="true">✓</span> Strict CSP; fonts and code served from this site only</li>
        <li><span aria-hidden="true">✓</span> Share links carry input in the URL fragment, never to a server</li>
        <li><span aria-hidden="true">✓</span> Keys and certificates are never printed back</li>
        <li><span aria-hidden="true">✓</span> Archives are listed locally; nothing is executed</li>
      </ul>
    </section>

    <section class="section" id="formats">
      <h2>One paste box. Eleven formats.</h2>
      <p class="muted section-intro">Detection ranks the best match first; everything else stays one click away. You can always force a format.</p>
      <div class="format-grid">
        {#each formats as unpacker (unpacker.id)}
          <div class="format">
            <div class="format-head">
              {#if FORMAT_PAGES[unpacker.id]}<a class="link" href={FORMAT_PAGES[unpacker.id]}>{FEATURES[unpacker.id as keyof typeof FEATURES]?.name ?? unpacker.name}</a>{:else}<strong>{FEATURES[unpacker.id as keyof typeof FEATURES]?.name ?? unpacker.name}</strong>{/if}
              {#if FEATURES[unpacker.id as keyof typeof FEATURES]?.tier === "pro"}<span class="pro-mark">Pro</span>{/if}
            </div>
            <p class="muted small">{FEATURES[unpacker.id as keyof typeof FEATURES]?.description ?? unpacker.name}</p>
          </div>
        {/each}
      </div>
    </section>

    <section class="section landing-split landing-reverse" id="pricing">
      <div>
        <h2>Pricing</h2>
        <p class="muted section-intro">Free for the everyday decodes. Pro covers the security-focused and bulk tools. Buy Pro once and use it across your own browsers and devices. No subscription or usage credits.</p>
        <p class="micro muted">Pro Direct: ${DIRECT_PRICE_USD} USD once, plus applicable tax. Activate with your Polar license key and restore access whenever you clear browser data. Seven-day offline grace period.</p>
      </div>
      <div class="plan-list">
        <div class="plan">
          <h3>Free</h3>
          <p class="plan-price"><strong>$0</strong><span>forever · no account</span></p>
          <p class="muted small">The formats developers reach for most.</p>
          <ul>
            {#each freeFeatures as unpacker (unpacker.id)}<li>{unpacker.name}</li>{/each}
          </ul>
          <a class="btn" href="/app">Start free</a>
        </div>
        <div class="plan featured">
          <h3>Pro Direct <span class="pro-mark">Pay once</span></h3>
          <p class="plan-price"><strong>${DIRECT_PRICE_USD}</strong><span>USD one-time · via Polar</span></p>
          <p class="muted small">Everything in Free, plus:</p>
          <ul>
            {#each proFeatures as unpacker (unpacker.name)}<li>{unpacker.name}</li>{/each}
          </ul>
          <p class="muted small">One person. Unlimited local use within safety limits. Future improvements to these tools included.</p>
          <a class="btn solid" href={DIRECT_CHECKOUT_URL}>Buy Pro via Polar</a>
          <p class="muted small">Also available: <a class="link" href={APPSUMO_LISTING_URL}>AppSumo Pro Lifetime — ${APPSUMO_PRICE_USD} one-time</a>. Check AppSumo for current pricing and availability.</p>
          <a class="link plan-activation" href="/app#redeem">Already purchased? Activate your license</a>
        </div>
      </div>
    </section>

    <section class="section story" id="about">
      <h2>Developer tools that keep your data local</h2>
      <p>Built for software developers, security engineers and DevOps teams wherever they work. Decode tokens and encodings, inspect keys and certificates, understand schedules and headers, and peek inside archives without uploading your input.</p>
      <p>Developers paste sensitive strings into decoder sites every day. This workspace brings everyday inspection tasks into one place with clear warnings and local processing. Nothing you paste is uploaded.</p>
    </section>

    <section class="section" id="questions">
      <h2>Questions</h2>
      <div class="faq-list">
        {#each faq as section (section.title)}
          <details>
            <summary>{section.title}</summary>
            {#each section.paragraphs as paragraph}<p>{paragraph}</p>{/each}
          </details>
        {/each}
      </div>
    </section>

    <section class="final-cta">
      <h2>Give a token to the tool.<br /><span class="muted">Keep the secret to yourself.</span></h2>
      <a class="btn solid" href="/app">Open the tool</a>
    </section>
  </main>

  <footer class="landing-footer">
    <span class="muted">Runs entirely in your browser. Nothing is uploaded.</span>
    <span class="muted">
      <a href="/company">Company</a> · <a href="/security">Security</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/refunds">Refunds</a>
    </span>
    <span class="footer-badges">
      <a href="https://www.producthunt.com/products/unpacking_the_world" rel="noopener nofollow">Product Hunt</a>
      <a href="https://devpages.io" rel="noopener nofollow">DevPages</a>
      <a href="https://nicklaunches.com/products/unpacking-the-world/" rel="noopener nofollow">Nick Launches</a>
    </span>
  </footer>
</div>

<script lang="ts">
  import { getPublicPage, PUBLIC_REVIEW, type PublicPage } from "../public-content.ts";
  let { page }: { page: PublicPage } = $props();
</script>

<div class="public-site">
  <a class="skip-link" href="#content">Skip to content</a>
  <header class="landing-nav">
    <a class="brand" href="/"><span aria-hidden="true">📦</span> unpacking_the_world</a>
    <nav aria-label="Main navigation">
      <a href="/tools">Tools</a><a href="/security">Privacy &amp; security</a><a href="/#pricing">Pricing</a><a href="/#questions">FAQ</a>
    </nav>
    <a class="btn solid" href="/app">Open the tool</a>
  </header>
  <main id="content" class="public-content">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Home</a>
      {#if page.path.startsWith('/tools/')}
        <span aria-hidden="true">/</span><a href="/tools">Tools</a>
      {/if}
      <span aria-hidden="true">/</span><span aria-current="page">{page.heading}</span>
    </nav>
    <article>
      <header class="public-intro">
        <p class="public-eyebrow">{page.category}{page.format ? page.pro ? ' · Pro tool' : ' · Free tool' : ''}</p>
        <h1>{page.heading}</h1>
        <p class="lede">{page.intro}</p>
        {#if page.format}
          <a class="btn solid" href={`/app#format=${page.format}`}>{page.pro ? 'Open certificate viewer (Pro)' : `Open ${page.heading}`}</a>
          <p class="micro muted">{page.pro ? 'Requires Pro activation. No certificate trust verification.' : 'No sign-up. Decoding stays on your device.'}</p>
        {/if}
      </header>
      {#each page.sections as section (section.title)}
        <section class="public-section">
          <h2>{section.title}</h2>
          {#each section.paragraphs as paragraph}<p>{paragraph}</p>{/each}
          {#if section.bullets}<ul>{#each section.bullets as bullet}<li>{bullet}</li>{/each}</ul>{/if}
          {#if section.code}<pre><code>{section.code}</code></pre>{/if}
          {#if section.table}
            <div class="table-scroll" role="region" aria-label={`${section.title} reference table`}>
              <table>
                <thead><tr>{#each section.table.headings as heading}<th scope="col">{heading}</th>{/each}</tr></thead>
                <tbody>{#each section.table.rows as row}<tr>{#each row as cell}<td>{cell}</td>{/each}</tr>{/each}</tbody>
              </table>
            </div>
          {/if}
          {#if section.links}<ul class="reference-links">{#each section.links as link}<li><a href={link.href}>{link.label}</a></li>{/each}</ul>{/if}
        </section>
      {/each}
      <p class="content-maintenance">Content updated <time datetime="2026-11-29">29 November 2026</time>. Maintained by <a href="/company">Sandile Mongi Dlamini</a>. Product explanations describe the current implementation; they are not an independent security audit.</p>
      {#if PUBLIC_REVIEW.paths.has(page.path)}
        <p class="content-maintenance">Reviewed by <a href="/company">{PUBLIC_REVIEW.name}</a>, {PUBLIC_REVIEW.role}, on <time datetime={PUBLIC_REVIEW.date}>29 November 2026</time>. Factual and editorial review.</p>
      {/if}
      {#if page.related?.length}
        <aside class="public-related" aria-label="Related pages">
          <h2>{page.path === '/tools' ? 'Choose a tool' : 'Related pages'}</h2>
          <ul>{#each page.related as path}{@const related = getPublicPage(path)}<li><a href={path}>{related?.heading}</a></li>{/each}</ul>
        </aside>
      {/if}
    </article>
  </main>
  <footer class="landing-footer">
    <span>Decoding stays in your browser.</span>
    <nav aria-label="Footer"><a href="/company">Company</a> · <a href="/security">Security</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/refunds">Refunds</a></nav>
  </footer>
</div>

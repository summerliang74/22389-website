<script setup>
import { RouterLink } from 'vue-router'
import CadPreview from '../components/CadPreview.vue'
import PageFooter from '../components/PageFooter.vue'
import { downloadPath, fileName, fileSize } from '../decodeCad.js'
</script>

<template>
  <div class="route-view resource">
    <main>
      <header>
        <p class="section-kicker">Resource / 2025–2026</p>
        <h1 class="header-font">DECODE<br><span>Robot CAD.</span></h1>
        <p class="summary">See how our swerve drive, roller intake and auto-aim launcher fit together.</p>
      </header>
      <CadPreview class="model" />
      <div class="actions">
        <a class="download" :href="downloadPath" :download="fileName">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>
          Download .F3D
          <span class="mono">{{ (fileSize / 1e6).toFixed(1) }} MB</span>
        </a>
        <p class="file mono">{{ fileName }} · Autodesk Fusion</p>
        <RouterLink to="/seasons/decode#decode-robot" class="season">
          DECODE engineering notes <span aria-hidden="true">→</span>
        </RouterLink>
      </div>
    </main>
    <PageFooter />
  </div>
</template>

<style scoped>
.resource {
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  padding-top: 4rem;
  background: #050505;
}
main {
  flex: 1;
  display: grid;
  grid-template-columns: 40% minmax(0, 1fr);
  grid-template-rows: auto auto;
  column-gap: 4%;
  align-content: center;
  width: min(1280px, 92%);
  margin: auto;
  padding-block: clamp(2.5rem, 6vh, 5rem);
}
header { align-self: end; }
.section-kicker { display: flex; align-items: center; gap: .85rem; color: #ef4444; }
.section-kicker::before { content: ''; width: 2rem; height: 2px; background: var(--accent); }
h1 {
  margin: 1.6rem 0;
  font-size: min(6.1vw, 5.3rem);
  font-style: italic;
  line-height: .94;
  text-transform: uppercase;
  letter-spacing: -.06em;
}
h1 span { color: var(--accent); }
.summary { max-width: 24em; text-wrap: balance; color: #b4b4bc; line-height: 1.7; font-size: clamp(1rem, 1.3vw, 1.125rem); }
.model { grid-column: 2; grid-row: 1 / 3; min-height: clamp(31rem, 44vw, 40rem); }
.actions { padding-top: 2.25rem; }
.download {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  gap: .8rem;
  padding: 1.15rem 1.4rem;
  background: var(--accent);
  color: white;
  font-size: .95rem;
  font-weight: 750;
  transition: background .2s;
}
.download:hover { background: #b91c1c; }
.download svg { width: 1.25rem; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.download span { margin-left: .5rem; padding-left: 1.25rem; font-size: .72rem; border-left: 1px solid #ffffff66; }
.file { margin-top: .85rem; color: #a1a1aa; font-size: .7rem; }
.season { display: inline-flex; gap: .7rem; align-items: center; margin-top: 2.25rem; font-size: .9rem; font-weight: 600; }
.season span { color: #ef4444; font-size: 1.2rem; }
.season:hover { text-decoration: underline; text-underline-offset: .25rem; }
@media (max-width: 820px) {
  main { display: flex; flex-direction: column; justify-content: center; width: min(36rem, 100% - 2rem); padding-block: 2rem; }
  header { align-self: auto; }
  h1 { margin: 1rem 0; font-size: min(12.5vw, 4.5rem); }
  .summary { max-width: none; font-size: .94rem; line-height: 1.55; }
  .model { margin-top: 1.5rem; min-height: clamp(21rem, 97vw, 32rem); }
  .actions { padding-top: 1.25rem; }
  .download { width: 100%; justify-content: center; padding-inline: .5rem; }
  .file { text-align: center; }
  .season { margin-top: 1.5rem; }
}
@media (max-width: 640px) {
  .resource { padding-top: 5.5rem; }
}
</style>

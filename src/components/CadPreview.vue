<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const frame = ref(null)
const canvas = ref(null)
const ready = ref(false)
const failed = ref(false)
const canExpand = ref(false)
const expanded = ref(false)
let viewer

function showFallback() {
  failed.value = true
  ready.value = false
  viewer?.dispose()
  viewer = null
}

function syncFullscreen() {
  expanded.value = document.fullscreenElement === frame.value
}

async function toggleFullscreen() {
  try {
    if (expanded.value) await document.exitFullscreen()
    else await frame.value.requestFullscreen()
  } catch {
    canExpand.value = false
  }
}

function moveCamera(event) {
  const controls = viewer.controls
  switch (event.key) {
    case 'ArrowLeft': controls.rotateLeft(-0.15); break
    case 'ArrowRight': controls.rotateLeft(0.15); break
    case 'ArrowUp': controls.rotateUp(0.15); break
    case 'ArrowDown': controls.rotateUp(-0.15); break
    case '+': controls.dollyIn(0.8); break
    case '-': controls.dollyOut(0.8); break
    case 'Home': controls.reset(); break
    default: return
  }
  event.preventDefault()
}

onMounted(async () => {
  canExpand.value = document.fullscreenEnabled
  document.addEventListener('fullscreenchange', syncFullscreen)
  try {
    const { createCadViewer } = await import('./createCadViewer.js')
    if (canvas.value) viewer = createCadViewer(canvas.value, () => { ready.value = true }, showFallback)
  } catch {
    showFallback()
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  viewer?.dispose()
})
</script>

<template>
  <figure ref="frame" class="preview mono" aria-label="DECODE robot CAD preview">
    <img v-if="!ready" src="../decode.webp" alt="Front-left CAD view of AE86’s DECODE robot">
    <canvas v-if="!failed" ref="canvas" :class="{ ready }" :tabindex="ready ? 0 : -1"
      aria-label="3D model of AE86’s DECODE robot. Use arrow keys to rotate, plus and minus to zoom, Home to reset."
      @keydown="moveCamera" @webglcontextlost="showFallback" />
    <figcaption>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 2.8 7v10L12 22l9.2-5V7L12 2Zm0 20V12m9.2-5L12 12 2.8 7"/></svg>
      {{ ready ? '3D model' : 'CAD preview' }}
    </figcaption>
    <button v-if="canExpand" type="button" class="expand" :aria-label="expanded ? 'Exit fullscreen' : 'View fullscreen'" @click="toggleFullscreen">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path v-if="expanded" d="M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6"/>
        <path v-else d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>
      </svg>
    </button>
    <template v-if="ready">
      <p class="hint">Drag to rotate<span> · Scroll to zoom</span></p>
      <div class="controls">
        <button type="button" aria-label="Zoom out" title="Zoom out" @click="viewer.controls.dollyOut(0.8)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>
        </button>
        <button type="button" aria-label="Zoom in" title="Zoom in" @click="viewer.controls.dollyIn(0.8)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>
        </button>
        <button type="button" aria-label="Reset view" title="Reset view" @click="viewer.controls.reset()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 6M4 4v6h6"/></svg>
        </button>
      </div>
    </template>
    <a v-else-if="failed" class="hint" href="/assets/images/seasons/decode/robot-cad-2.png">View opposite side ↗</a>
  </figure>
</template>

<style scoped>
.preview {
  --inset: clamp(.8rem, 1.5vw, 1.4rem);
  position: relative;
  margin: 0;
  isolation: isolate;
  border: 1px solid #303035;
  background: radial-gradient(ellipse at center, #27282c, #0b0b0d 78%);
  color: #d4d4d8;
  font-size: .65rem;
  text-transform: uppercase;
  letter-spacing: .1em;
}
.preview::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: linear-gradient(#ffffff0a 1px, transparent 1px), linear-gradient(90deg, #ffffff0a 1px, transparent 1px);
  background-size: 36px 36px;
  background-position: center;
}
canvas, img { position: absolute; width: 100%; height: 100%; inset: 0; }
img { object-fit: contain; }
canvas { opacity: 0; pointer-events: none; }
canvas.ready { opacity: 1; pointer-events: auto; cursor: grab; }
canvas.ready:active { cursor: grabbing; }
canvas:focus-visible { outline: 2px solid #f87171; outline-offset: -2px; }
figcaption, .hint, .controls, .expand { position: absolute; }
figcaption, .hint { left: var(--inset); pointer-events: none; }
figcaption { top: calc(var(--inset) + .65rem); display: flex; align-items: center; gap: .55rem; font-weight: 700; padding: 0; }
figcaption svg { color: #ef4444; }
.hint { bottom: calc(var(--inset) + .7rem); color: #a1a1aa; font-size: .6rem; }
a.hint { color: #fff; pointer-events: auto; text-decoration: underline; }
.controls, .expand { right: var(--inset); background: #111113e6; border: 1px solid #3f3f46; }
.expand { top: var(--inset); }
.controls { display: flex; bottom: var(--inset); }
button { width: 2.5rem; height: 2.5rem; display: grid; place-items: center; }
button + button { border-left: 1px solid #3f3f46; }
button:hover { color: #fff; background: #303035; }
svg { width: 1.1rem; height: 1.1rem; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linejoin: round; stroke-linecap: round; }
@media (pointer: coarse), (max-width: 960px) {
  .hint span { display: none; }
}
</style>

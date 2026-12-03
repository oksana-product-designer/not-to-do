import { defineConfig } from 'vite';
import { tasks, suggestions, count } from './src/data/ways-out.js';

// Screen 5 · Ways out: the two lists are written into index.html from src/data/ways-out.js, so the words
// live in one file and are still plain HTML (readable without JS and by screen readers).
// Markers in index.html: <!-- ways-out:count -->, <!-- ways-out:tasks -->, <!-- ways-out:instead -->.
// --row places each task and its pills on the same grid row.
// Row 1 starts lit: that is the still picture for reduced motion and no JS (ways.js clears it when motion runs).
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function waysOutLists() {
  const taskItems = tasks.map((task, i) => (
    `<li class="ways__task${i === 0 ? ' is-lit' : ''}" style="--row: ${i + 1}"><span class="ways__task-text">${esc(task)}</span><span class="ways__dots" aria-hidden="true"></span></li>`
  )).join('\n');
  const rowItems = suggestions.map((row, i) => {
    const pills = row.map((s, j) => `<span class="ways__pill${i === 0 && j === 0 ? ' is-lit' : ''}">${esc(s)}</span>`)
      .join('<span class="visually-hidden">, </span>');
    return `<li class="ways__row" style="--row: ${i + 1}"><span class="ways__track"><span class="ways__set">${pills}</span></span></li>`;
  }).join('\n');
  return {
    name: 'ways-out-lists',
    transformIndexHtml(html) {
      return html
        .replaceAll('<!-- ways-out:count -->', String(count))
        .replace('<!-- ways-out:tasks -->', taskItems)
        .replace('<!-- ways-out:instead -->', rowItems);
    },
  };
}

// GitHub Pages serves this site from a subfolder: https://oksana-product-designer.github.io/not-to-do/
// Every built URL must start with that folder name, so base is set to it.
// Netlify (the waitlist version) serves it from the root of its own domain. Netlify sets NETLIFY=true while it
// builds, so there base is '/'. Local dev and the GitHub Pages build keep the subfolder.
export default defineConfig({
  base: process.env.NETLIFY ? '/' : '/not-to-do/',
  build: { target: 'esnext' },
  plugins: [waysOutLists()],
});

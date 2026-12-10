import { defineConfig, type Plugin } from 'vite';
import { renderWork } from './src/render/work.ts';
import { renderGmgnRef } from './src/render/contact.ts';
import { renderClients } from './src/render/clients.ts';

// Renders data-driven sections into index.html at build (and on each dev request),
// so content is real HTML: no JS needed to read it, nothing shifts when JS boots.
// Vite restarts the dev server when clips.ts or config.ts change.
function renderSections(): Plugin {
  return {
    name: 'devcy-render-sections',
    transformIndexHtml(html) {
      return html.replace('<!--@work-->', renderWork()).replace('<!--@gmgn-ref-->', renderGmgnRef())
        .replace('<!--@clients-->', renderClients());
    },
  };
}

// The stylesheet is ~8KB gzipped: inlining it saves a render-blocking round
// trip on first load (Lighthouse measured ~300ms on simulated 4G).
function inlineCss(): Plugin {
  return {
    name: 'devcy-inline-css',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle;
        if (!bundle) return html;
        for (const [name, chunk] of Object.entries(bundle)) {
          if (chunk.type !== 'asset' || !name.endsWith('.css')) continue;
          const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const tag = new RegExp(`<link[^>]+href="/${escaped}"[^>]*>`);
          if (!tag.test(html)) continue;
          html = html.replace(tag, () => `<style>${String(chunk.source)}</style>`);
          delete bundle[name];
        }
        return html;
      },
    },
  };
}

export default defineConfig({
  plugins: [renderSections(), inlineCss()],
  build: { target: 'es2020' },
});

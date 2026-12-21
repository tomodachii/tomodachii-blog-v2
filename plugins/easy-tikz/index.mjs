import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { visit } from "unist-util-visit"

const asset = (name) => fileURLToPath(new URL(name, import.meta.url))

export function EasyTikz() {
  return {
    name: "EasyTikz",
    markdownPlugins() {
      return [
        () => (tree) => {
          visit(tree, "code", (node, index, parent) => {
            if (node.lang !== "easy-tikz") return
            // Preserve the exact chart source as text, even if it contains HTML.
            parent.children[index] = {
              type: "paragraph",
              children: [],
              data: {
                hName: "div",
                hProperties: { className: ["easy-tikz-chart"] },
                hChildren: [
                  {
                    type: "element",
                    tagName: "pre",
                    properties: { className: ["easy-tikz-source"] },
                    children: [{ type: "text", value: node.value }],
                  },
                ],
              },
            }
          })
        },
      ]
    },
    externalResources() {
      return {
        css: [
          { content: "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" },
          { content: readFileSync(asset("styles.css"), "utf8"), inline: true },
        ],
        js: [
          {
            contentType: "inline",
            loadTime: "afterDOMReady",
            moduleType: "module",
            script: `
          async function loadEasyTikz() {
            const charts = document.querySelectorAll('.easy-tikz-chart:not([data-mounted])');
            if (!charts.length || !window.quartzStaticUrl) return;
            const { mount } = await import(new URL('plugins/easy-tikz/client.mjs', window.quartzStaticUrl).href);
            for (const chart of charts) if (chart.isConnected && !chart.dataset.mounted) mount(chart);
          }
          document.addEventListener('nav', loadEasyTikz);
          document.addEventListener('render', loadEasyTikz);
          loadEasyTikz();
        `,
          },
        ],
        assets: ["client.mjs", "engine.mjs"].map((name) => ({
          from: asset(name),
          to: `easy-tikz/${name}`,
        })),
      }
    },
  }
}

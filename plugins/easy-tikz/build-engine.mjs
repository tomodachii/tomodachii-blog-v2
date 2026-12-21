// Usage: node plugins/easy-tikz/build-engine.mjs <Easy TikZ checkout> <directory containing node_modules/katex>
import { build } from "esbuild"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const pluginDir = path.dirname(fileURLToPath(import.meta.url))
const [checkout, dependencies] = process.argv.slice(2).map((arg) => path.resolve(arg))
if (!checkout || !dependencies)
  throw new Error("Provide Easy TikZ checkout and KaTeX dependency directory")
const source = path.join(checkout, "src")
const compat = path.join(pluginDir, "browser-compat.ts")

await build({
  entryPoints: [path.join(pluginDir, "engine-entry.ts")],
  outfile: path.join(pluginDir, "engine.mjs"),
  alias: {
    "easy-tikz-upstream": source,
    obsidian: compat,
    katex: path.join(dependencies, "node_modules/katex/dist/katex.mjs"),
  },
  inject: [compat],
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  minify: true,
  legalComments: "inline",
  banner: {
    js: `/* Easy TikZ 6.3.8 (MIT), commit 806c997153d56352094540ea361ea50d6b731622.\n${await readFile(path.join(pluginDir, "LICENSE-easy-tikz.md"), "utf8")}\n${await readFile(path.join(pluginDir, "LICENSE-katex.txt"), "utf8")}\n*/`,
  },
  plugins: [
    {
      name: "standard-browser-dom",
      setup(builder) {
        // Replace Obsidian's Element prototype extensions in the renderer,
        // without installing any extensions on the website's DOM prototypes.
        builder.onLoad(
          { filter: /\/(mathlabel|renderer|renderer3d|webkit)\.ts$/ },
          async ({ path: filename }) => {
            if (!filename.startsWith(source + path.sep)) return
            let contents = await readFile(filename, "utf8")
            contents = contents
              .replace(
                "window.document.body.createDiv({ cls: 'easy-tikz-measure-host' })",
                "window.document.body.appendChild(createDiv({ cls: 'easy-tikz-measure-host' }))",
              )
              .replaceAll(".hasClass(", ".classList.contains(")
              .replaceAll(".appendText(", ".append(")
              .replace(/(\w+)\.setCssStyles\(/g, "Object.assign($1.style, ")
              .replace(
                "this.root.setCssProps({ '--etz-3d-width': `${w}px`, '--etz-3d-height': `${h}px` });",
                "this.root.style.setProperty('--etz-3d-width', `${w}px`); this.root.style.setProperty('--etz-3d-height', `${h}px`);",
              )
            return { contents, loader: "ts" }
          },
        )
      },
    },
  ],
})

# Easy TikZ for Quartz

A local Quartz 5 transformer for fenced `easy-tikz` blocks. The original chart text is preserved in the generated HTML as a fallback. On pages with a chart, Quartz loads the browser renderer on demand. Sliders redraw the chart, including parameter-dependent axis ranges and labels. The viewer also supports basic 3D rotation, Ctrl+wheel zoom and resetting the view.

## Preview

From the blog root, run `npm ci` if dependencies are missing, then `npx quartz build --serve`. Open `http://localhost:8080/zettelkasten/derivative` to try the existing derivative chart.

The plugin is enabled through `quartz.config.yaml` with the relative source `./plugins/easy-tikz`. Quartz links it automatically during a build. Keep this directory and the configuration entry in Git when publishing. No separate server or TeX installation is needed. The bundle is already built, so there is no need to download the upstream source when running Quartz or deploying to GitHub Pages.

Quartz's plugin doctor may report that the local plugin is not pinned in `quartz.lock.json`. The plugin's source and compiled engine are versioned with the blog. Quartz 5.5 generates absolute paths in local plugin lock entries, which are machine-specific, so this local source uses the relative configuration path instead.

This initial viewer supports ordinary chart rendering and independent slider controls. Full Obsidian editing, vault integrations, shared sliders between charts and animation controls are outside the current viewer. The chart in `Derivative.md` was used to verify the 2D renderer.

## Renderer maintenance

`engine.mjs` is generated from [Easy TikZ 6.3.8](https://github.com/Saiki77/easy-tikz) at commit `806c997153d56352094540ea361ea50d6b731622` and KaTeX 0.16.11. Their MIT licenses are included in the bundle and in this directory. `browser-compat.ts` and `build-engine.mjs` replace the small Obsidian-specific DOM and math typesetting APIs used by the renderer. The upstream chart parser, settings, expression evaluator and drawing logic are reused.

To regenerate the browser bundle from this version, run the following from the blog root in a Bash shell. This step is only necessary when modifying the renderer adapter or updating its upstream version.

```bash
work=$(mktemp -d)
git clone https://github.com/Saiki77/easy-tikz.git "$work/easy-tikz"
git -C "$work/easy-tikz" checkout 806c997153d56352094540ea361ea50d6b731622
npm install --prefix "$work/dependencies" katex@0.16.11
node plugins/easy-tikz/build-engine.mjs "$work/easy-tikz" "$work/dependencies"
npx quartz build --serve
```

Quartz API compatibility is declared in the plugin manifest. After a Quartz or Easy TikZ upgrade, check the derivative chart's sliders in the browser and run a normal Quartz build.

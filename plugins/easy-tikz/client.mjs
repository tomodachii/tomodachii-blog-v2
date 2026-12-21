import {
  readBlock,
  SettingsManager,
  normalizeParameters,
  SVGRenderer,
  SVG3DRenderer,
  SceneCache,
} from "./engine.mjs"

function element(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

export function mount(host) {
  if (host.dataset.mounted) return
  host.dataset.mounted = "true"
  const source = host.querySelector(".easy-tikz-source")
  const chart = element("div", "easy-tikz-plot")
  const controls = element("div", "easy-tikz-controls")
  const status = element("div", "easy-tikz-status")
  status.setAttribute("role", "status")
  host.append(chart, controls, status)
  let frame = 0
  let redrawTimer = 0
  let resizeObserver
  let onTheme

  try {
    const block = readBlock(source.textContent)
    if (typeof block === "string") throw new Error(block)
    const settings = SettingsManager.fromJSON(block.data)
    const math = settings.createMathContext()
    const cache = new SceneCache()
    const sliders = normalizeParameters(settings.getValue("parameters"))
    const initial = sliders.map((parameter) => parameter.value)
    const config = settings.toRendererConfig(math)
    const width = Number(block.data.displayWidth)
    host.style.width = `${Number.isFinite(width) && width > 0 ? width : config.width}px`
    host.dataset.align = ["left", "right"].includes(block.data.displayAlign)
      ? block.data.displayAlign
      : "center"
    const renderer3d = config.is3D ? new SVG3DRenderer() : null
    const camera = {
      rotationX: config.rotationX,
      rotationZ: config.rotationZ,
      zoom3D: config.zoom3D,
    }
    const originalCamera = { ...camera }
    const inputs = []
    const parseIssues = block.problems.map((problem) => problem.message).filter(Boolean)
    let settledRedraws = 0

    function draw(quality = "full") {
      if (!host.isConnected) return
      try {
        math.setParams(sliders)
        const current = settings.toRendererConfig(math)
        current.parameters = sliders
        Object.assign(current, camera)
        let issues
        if (renderer3d) {
          chart.style.aspectRatio = `${current.width} / ${current.height}`
          if (!chart.contains(renderer3d.getElement()))
            chart.replaceChildren(renderer3d.getElement())
          renderer3d.renderCanvas(current, { math })
          issues = renderer3d.issues
        } else {
          const renderer = new SVGRenderer(current, {
            math,
            cache,
            quality,
            pixelScale: Math.min(1, chart.clientWidth / current.width) || 1,
          })
          const svg = renderer.render()
          chart.replaceChildren(svg)
          issues = renderer.issues
          void renderer.mathSettled?.then((redraw) => {
            if (redraw && svg.isConnected && settledRedraws++ < 3) draw()
          })
        }
        const messages = [
          ...parseIssues,
          ...issues.filter((issue) => !issue.hiddenSource).map((issue) => issue.message),
        ]
        status.textContent = messages.join(" · ")
        source.hidden = true
      } catch (error) {
        status.textContent = `Easy TikZ: ${error.message}`
        if (!chart.firstChild) source.hidden = false
      }
    }

    function schedule() {
      settledRedraws = 0
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          draw("draft")
        })
      clearTimeout(redrawTimer)
      redrawTimer = setTimeout(() => draw(), 120)
    }

    for (const parameter of sliders) {
      const label = element("label", "easy-tikz-slider")
      const name = element("span", "", parameter.name)
      const input = element("input")
      input.type = "range"
      input.min = parameter.min
      input.max = parameter.max
      input.step = parameter.step
      input.value = parameter.value
      input.setAttribute("aria-label", parameter.name)
      const value = element("output", "", String(parameter.value))
      const update = () => {
        parameter.value = input.valueAsNumber
        value.textContent = String(parameter.value)
      }
      input.addEventListener("input", () => {
        update()
        schedule()
      })
      input.addEventListener("change", () => {
        update()
        draw()
      })
      label.append(name, input, value)
      controls.append(label)
      inputs.push({ input, update })
    }

    if (renderer3d) {
      chart.classList.add("easy-tikz-3d")
      let drag
      chart.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return
        drag = { x: event.clientX, y: event.clientY }
        chart.setPointerCapture(event.pointerId)
      })
      chart.addEventListener("pointermove", (event) => {
        if (!drag) return
        camera.rotationZ += (event.clientX - drag.x) * 0.5
        camera.rotationX = Math.max(
          -90,
          Math.min(90, camera.rotationX + (event.clientY - drag.y) * 0.5),
        )
        drag = { x: event.clientX, y: event.clientY }
        schedule()
      })
      for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
        chart.addEventListener(event, () => {
          drag = undefined
        })
      chart.addEventListener(
        "wheel",
        (event) => {
          if (!event.ctrlKey) return
          event.preventDefault()
          camera.zoom3D = Math.max(
            0.3,
            Math.min(3, camera.zoom3D * Math.exp(-event.deltaY * 0.002)),
          )
          schedule()
        },
        { passive: false },
      )
    }

    if (sliders.length || renderer3d) {
      const reset = element("button", "easy-tikz-reset", "Reset")
      reset.type = "button"
      reset.addEventListener("click", () => {
        inputs.forEach(({ input, update }, index) => {
          input.value = initial[index]
          update()
        })
        Object.assign(camera, originalCamera)
        schedule()
      })
      controls.append(reset)
    }
    draw()
    onTheme = () => schedule()
    document.addEventListener("themechange", onTheme)
    resizeObserver = new ResizeObserver(() => schedule())
    resizeObserver.observe(host)
    window.addCleanup?.(() => {
      document.removeEventListener("themechange", onTheme)
      resizeObserver.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(redrawTimer)
    })
  } catch (error) {
    status.textContent = `Easy TikZ: ${error.message}`
    source.hidden = false
  }
}

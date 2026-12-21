import katex from "katex"

// Browser equivalents of the small DOM API used by the upstream renderer.
export const activeDocument = document
export const activeWindow = window

type ElementOptions = { cls?: string; attr?: Record<string, string>; text?: string }

export function createEl(tag: string, options: ElementOptions = {}) {
  const element = document.createElement(tag)
  if (options.cls) element.className = options.cls
  for (const [name, value] of Object.entries(options.attr ?? {})) element.setAttribute(name, value)
  if (options.text) element.textContent = options.text
  return element
}
export const createDiv = (options?: ElementOptions) => createEl("div", options)
export const createSpan = (options?: ElementOptions) => createEl("span", options)

export function renderMath(source: string, displayMode: boolean) {
  const element = createSpan()
  katex.render(source, element, { displayMode, throwOnError: false, trust: false })
  return element
}
export const finishRenderMath = async () => {}
export const loadMathJax = async () => {}
export function createSvg(tag: string, options: ElementOptions = {}) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag)
  if (options.cls) element.setAttribute("class", options.cls)
  for (const [name, value] of Object.entries(options.attr ?? {})) element.setAttribute(name, value)
  if (options.text) element.textContent = options.text
  return element
}

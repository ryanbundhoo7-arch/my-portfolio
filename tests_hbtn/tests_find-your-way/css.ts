import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import postcss, { type AtRule, type ChildNode, type Root, type Rule } from 'postcss'
import { compile } from 'tailwindcss'

const require = createRequire(import.meta.url)
const REM = 16
let cache: { key: string; root: Root } | undefined

export interface Screen {
	width: number
	hover?: boolean
	focus?: boolean
}

export type Style = Record<string, string>

function studentCss(): string {
	const beside = resolve(decodeURIComponent(new URL(import.meta.url).pathname), '../../../src/index.css')
	const path = [beside, resolve('src/index.css')].find((candidate) => existsSync(candidate))
	return path ? readFileSync(path, 'utf8') : ''
}

async function stylesheet(): Promise<Root> {
	const source = studentCss()
	const input = /@import\s+["']tailwindcss/.test(source) ? source : `@import "tailwindcss";\n${source}`
	const compiler = await compile(input, {
		base: resolve('src'),
		loadStylesheet: async (id: string, base: string) => {
			const path = id.startsWith('.')
				? resolve(base, id)
				: require.resolve(id === 'tailwindcss' ? 'tailwindcss/index.css' : id)
			return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
		},
	})
	const classes = new Set<string>()
	for (const el of document.querySelectorAll('[class]')) for (const name of el.classList) classes.add(name)
	const key = [...classes].sort().join(' ')
	if (cache?.key !== key) cache = { key, root: postcss.parse(compiler.build([...classes])) }
	return cache.root
}

export function px(value: string | undefined): number {
	if (!value) return 0
	const text = value.trim()
	const product = text.match(/^calc\(\s*([\d.]+)(rem|em|px)?\s*\*\s*([\d.]+)\s*\)$/)
	if (product) return Number(product[1]) * Number(product[3]) * (product[2] === 'px' ? 1 : REM)
	const number = parseFloat(text)
	if (Number.isNaN(number)) return 0
	return /^-?[\d.]+r?em$/.test(text) ? number * REM : number
}

function mediaHolds(params: string, screen: Screen): boolean {
	return params.split(/\s+and\s+/).every((part) => {
		const query = part.trim()
		const range = query.match(/^\(\s*width\s*(>=|<=|>|<)\s*([\d.]+\w+)\s*\)$/)
		if (range) {
			const limit = px(range[2])
			if (range[1] === '>=') return screen.width >= limit
			if (range[1] === '>') return screen.width > limit
			if (range[1] === '<') return screen.width < limit
			return screen.width <= limit
		}
		const minmax = query.match(/^\(\s*(min|max)-width\s*:\s*([\d.]+\w+)\s*\)$/)
		if (minmax) return minmax[1] === 'min' ? screen.width >= px(minmax[2]) : screen.width <= px(minmax[2])
		if (/^\(\s*hover\s*:\s*hover\s*\)$/.test(query)) return true
		return query === 'screen' || query === 'all'
	})
}

function selectorHolds(selector: string, el: Element, screen: Screen): boolean {
	if (selector.includes('::')) return false
	let plain = selector
	const states: [string, boolean | undefined][] = [
		[':hover', screen.hover],
		[':focus-visible', screen.focus],
		[':focus-within', screen.focus],
		[':focus', screen.focus],
	]
	for (const [pseudo, on] of states) {
		if (!plain.includes(pseudo)) continue
		if (!on) return false
		plain = plain.split(pseudo).join('')
	}
	try {
		return el.matches(plain.trim() === '' ? '*' : plain)
	} catch {
		return false
	}
}

function context(node: ChildNode['parent']): { selectors: string[]; medias: string[]; known: boolean; layer: string } {
	const path: (Rule | AtRule)[] = []
	for (let at = node; at && at.type !== 'root'; at = at.parent) path.unshift(at as Rule | AtRule)
	let selectors = ['']
	const medias: string[] = []
	let known = true
	let layer = ''
	for (const step of path) {
		if (step.type === 'rule') {
			selectors = selectors.flatMap((outer) =>
				step.selectors.map((inner) => {
					if (outer === '') return inner
					return inner.includes('&') ? inner.split('&').join(outer) : `${outer} ${inner}`
				})
			)
		} else if (step.name === 'media') medias.push(step.params)
		else if (step.name === 'layer') layer = layer || step.params.trim()
		else if (step.name !== 'supports') known = false
	}
	return { selectors, medias, known, layer }
}

function resolveVars(value: string, vars: Style): string {
	let out = value
	for (let i = 0; i < 20 && out.includes('var('); i++) {
		out = out.replace(/var\(\s*(--[\w-]+)\s*(?:,([^()]*))?\)/g, (_, name: string, fallback?: string) =>
			(vars[name] ?? fallback ?? '').trim()
		)
	}
	return out.trim()
}

export async function styleAt(el: Element, screen: Screen | number): Promise<Style> {
	const at = typeof screen === 'number' ? { width: screen } : screen
	const root = await stylesheet()
	const theme: Style = {}
	const style: Style = {}
	const layers: string[] = []
	root.walkAtRules('layer', (rule) => {
		for (const name of rule.params.split(',')) if (!layers.includes(name.trim())) layers.push(name.trim())
	})
	const rank = (layer: string, important: boolean) =>
		(important ? 1000 : 0) + (layer === '' ? layers.length : layers.indexOf(layer))
	const won: Record<string, number> = {}
	root.walkDecls((decl) => {
		const { selectors, medias, known, layer } = context(decl.parent)
		if (!known || !medias.every((params) => mediaHolds(params, at))) return
		if (decl.prop.startsWith('--') && selectors.some((selector) => /^:(root|host)$/.test(selector.trim()))) {
			theme[decl.prop] = decl.value
		}
		if (!selectors.some((selector) => selectorHolds(selector, el, at))) return
		const weight = rank(layer, Boolean(decl.important))
		if (weight < (won[decl.prop] ?? -1)) return
		won[decl.prop] = weight
		style[decl.prop] = decl.value
	})
	const vars = { ...theme }
	for (const [prop, value] of Object.entries(style)) if (prop.startsWith('--')) vars[prop] = value
	const resolved: Style = {}
	for (const [prop, value] of Object.entries(style)) resolved[prop] = resolveVars(value, vars)
	return resolved
}

export function columns(style: Style, width: number): number {
	if (!/grid/.test(style.display ?? '')) return 1
	const value = style['grid-template-columns'] ?? 'none'
	const repeat = value.match(/^repeat\(\s*(\d+)/)
	if (repeat) return Number(repeat[1])
	const auto = value.match(/^repeat\(\s*auto-fi(?:t|ll)\s*,\s*minmax\(\s*([\d.]+\w+)/)
	if (auto) return Math.max(1, Math.floor(width / px(auto[1])))
	if (value === 'none') return 1
	return value
		.replace(/\([^()]*(\([^()]*\)[^()]*)*\)/g, 'x')
		.trim()
		.split(/\s+/).length
}

export function sideBySide(style: Style, width: number): boolean {
	const display = style.display ?? 'block'
	if (/flex/.test(display)) return !(style['flex-direction'] ?? 'row').startsWith('column')
	return columns(style, width) >= 2
}

export function painted(style: Style): boolean {
	const colour = (style['background-color'] ?? '').replace(/\s+/g, '')
	return colour !== '' && colour !== 'transparent' && colour !== 'rgba(0,0,0,0)' && colour !== 'inherit'
}

export function widest(style: Style, pattern: RegExp): number {
	return Math.max(0, ...Object.entries(style).filter(([prop]) => pattern.test(prop)).map(([, value]) => px(value)))
}

export function opacity(style: Style): number {
	const value = style.opacity
	if (value === undefined || value === '') return 1
	return value.endsWith('%') ? parseFloat(value) / 100 : parseFloat(value)
}

export function changes(rest: Style, other: Style, pattern: RegExp): boolean {
	const props = new Set([...Object.keys(rest), ...Object.keys(other)].filter((prop) => pattern.test(prop)))
	return [...props].some((prop) => (rest[prop] ?? '') !== (other[prop] ?? ''))
}

export async function shownAt(el: Element, screen: Screen | number): Promise<boolean> {
	for (let node: Element | null = el; node && node !== document.documentElement; node = node.parentElement) {
		if ((await styleAt(node, screen)).display === 'none') return false
	}
	return true
}

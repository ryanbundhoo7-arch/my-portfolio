// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../../src/App.tsx'
import { profile, projects } from '../../src/content.ts'
import { changes, styleAt, type Style } from './css.ts'

const systemTheme = (dark: boolean) =>
	vi.stubGlobal('matchMedia', (query: string) => ({
		matches: dark && query.includes('dark'),
		media: query,
		addEventListener: () => {},
		removeEventListener: () => {},
		addListener: () => {},
		removeListener: () => {},
	}))

beforeEach(() => {
	localStorage.clear()
	document.documentElement.className = ''
	systemTheme(false)
	vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
})

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
	localStorage.clear()
	document.documentElement.className = ''
})

const open = () => {
	const user = userEvent.setup()
	render(<App />)
	return user
}
const flat = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim()
const header = () => screen.getByRole('banner')
const region = (name: string) => screen.getByRole('region', { name })
const cards = () => within(region('Projects')).queryAllByRole('article')
const shown = () => cards().map((article) => flat(article.querySelector('h3')?.textContent))
const card = (title: string) => {
	const found = cards().find((article) => flat(article.querySelector('h3')?.textContent) === flat(title))
	if (!found) throw new Error(`No project card titled ${title}`)
	return found
}
const tags = [...new Set(projects.flatMap((project) => project.tags))]

void systemTheme
void header
void card
void shown
void tags
void profile

const toggle = () => screen.getByRole('button', { name: 'Dark mode' })
const dark = () => document.documentElement.classList.contains('dark')
const paint = async () => {
	const main = screen.getByRole('main')
	const surfaces: Element[] = [document.documentElement, document.body, header(), main]
	for (let node = main.parentElement; node && node !== document.body; node = node.parentElement) surfaces.push(node)
	const styles = []
	for (const surface of surfaces) styles.push(await styleAt(surface, 1024))
	return styles
}
const repainted = (before: Style[], after: Style[]) =>
	before.some((style, index) => changes(style, after[index], /^(background-color|color)$/))

describe('dark mode', () => {
	it('starts light, with the button not pressed', () => {
		open()
		expect(dark()).toBe(false)
		expect(toggle().getAttribute('aria-pressed')).toBe('false')
	})
	it('turns on with the button', async () => {
		const user = open()
		await user.click(toggle())
		expect(dark(), 'The class dark on <html>').toBe(true)
		expect(toggle().getAttribute('aria-pressed')).toBe('true')
	})
	it('changes the colours of the page', async () => {
		const user = open()
		const light = await paint()
		await user.click(toggle())
		expect(repainted(light, await paint()), 'The background or the text colour changes in dark mode').toBe(true)
	})
})

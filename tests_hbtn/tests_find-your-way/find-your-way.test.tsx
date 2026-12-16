// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../../src/App.tsx'
import { profile, projects } from '../../src/content.ts'
import { changes, shownAt, styleAt } from './css.ts'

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

const nav = () => within(header()).getByRole('navigation', { name: 'Main' })
const links = (name: string) => within(nav()).getAllByRole('link', { name })
const menu = () => within(header()).getByRole('button', { name: 'Menu' })
const anyShown = async (elements: Element[], width: number) => {
	for (const element of elements) if (await shownAt(element, width)) return true
	return false
}
const SECTIONS = ['About', 'Projects', 'Contact']

describe('the navigation', () => {
	it('links to the three sections', () => {
		open()
		for (const name of SECTIONS) expect(links(name)[0].getAttribute('href')).toBe(`#${name.toLowerCase()}`)
	})
	it('shows its links on a laptop', async () => {
		open()
		expect(await anyShown(links('About'), 1280), 'A visible About link at 1280 px').toBe(true)
	})
	it('hides its links on a phone until Menu is pressed', async () => {
		const user = open()
		expect(await anyShown(links('About'), 375), 'A visible About link at 375 px, menu closed').toBe(false)
		await user.click(menu())
		expect(await anyShown(links('About'), 375), 'A visible About link at 375 px, menu open').toBe(true)
	})
	it('starts the page with a skip link', async () => {
		const user = open()
		await user.tab()
		expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Skip to content' }))
	})
})

// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../../src/App.tsx'
import { profile, projects } from '../../src/content.ts'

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

const filters = () => within(region('Projects')).getAllByRole('button').filter((button) => button.hasAttribute('aria-pressed'))
const filter = (name: string) => {
	const found = filters().find((button) => flat(button.textContent) === name)
	if (!found) throw new Error(`No filter button named ${name}`)
	return found
}
const pressed = () => filters().filter((button) => button.getAttribute('aria-pressed') === 'true').map((button) => flat(button.textContent))
const tagged = (tag: string) => projects.filter((project) => project.tags.includes(tag)).map((project) => flat(project.title))

describe('the tag filter', () => {
	it('has a button for All and one per tag', () => {
		open()
		expect(filters().map((button) => flat(button.textContent))).toEqual(['All', ...tags])
	})
	it('shows only the projects of the tag you pick', async () => {
		const user = open()
		await user.click(filter(tags[0]))
		expect(shown()).toEqual(tagged(tags[0]))
	})
	it('shows everything again with All', async () => {
		const user = open()
		await user.click(filter(tags[0]))
		await user.click(filter('All'))
		expect(shown()).toEqual(projects.map((project) => flat(project.title)))
	})
})

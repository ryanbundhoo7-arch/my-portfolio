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

const sorter = () => within(region('Projects')).getByLabelText('Sort by') as HTMLSelectElement
const featured = projects.map((project) => flat(project.title))
const newest = [...projects].sort((a, b) => b.year - a.year).map((project) => flat(project.title))
const byTitle = [...projects]
	.sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }))
	.map((project) => flat(project.title))
const filterButton = (name: string) => {
	const found = within(region('Projects'))
		.getAllByRole('button')
		.find((button) => button.hasAttribute('aria-pressed') && flat(button.textContent) === name)
	if (!found) throw new Error(`No filter button named ${name}`)
	return found
}

describe('sorting the projects', () => {
	it('offers Featured, Newest and Title', () => {
		open()
		expect([...sorter().options].map((option) => option.textContent)).toEqual(['Featured', 'Newest', 'Title'])
	})
	it('puts the newest project first', async () => {
		const user = open()
		await user.selectOptions(sorter(), 'Newest')
		expect(shown()).toEqual(newest)
	})
})

// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../../src/App.tsx'
import { profile, projects } from '../../src/content.ts'
import { columns, styleAt, widest } from './css.ts'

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

const grid = () => {
	const list = cards()[0].closest('ul')
	if (!list) throw new Error('The project cards are not inside a <ul>')
	return list
}
const columnsAt = async (width: number) => columns(await styleAt(grid(), width), width)

describe('the Projects section', () => {
	it('shows one card per project, in the order of your content', () => {
		open()
		expect(shown()).toEqual(projects.map((project) => flat(project.title)))
	})
	it('shows the summary and the tags of a project', () => {
		open()
		const first = projects[0]
		expect(flat(card(first.title).textContent)).toContain(flat(first.summary))
		expect(within(card(first.title)).getAllByRole('listitem').map((item) => flat(item.textContent))).toEqual(first.tags)
	})
	it('is one column on a phone and three on a laptop', async () => {
		open()
		expect(await columnsAt(375), 'Columns of the project grid at 375 px').toBe(1)
		expect(await columnsAt(1280), 'Columns of the project grid at 1280 px').toBe(3)
	})
})

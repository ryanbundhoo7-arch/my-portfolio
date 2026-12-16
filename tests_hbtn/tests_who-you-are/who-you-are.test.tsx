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

describe('your content', () => {
	it('has your name and your role', () => {
		expect(profile.name.trim(), 'profile.name is still the placeholder').not.toBe('Your name')
		expect(profile.name.trim().length, 'profile.name is too short').toBeGreaterThanOrEqual(3)
		expect(profile.role.trim(), 'profile.role is still the placeholder').not.toBe('Your role')
	})
	it('has at least three projects', () => {
		expect(projects.length, 'Number of projects in src/content.ts').toBeGreaterThanOrEqual(3)
	})
})

describe('the header', () => {
	it('shows your name as the heading of the page', () => {
		open()
		expect(within(header()).getByRole('heading', { level: 1 }).textContent).toBe(profile.name)
	})
})

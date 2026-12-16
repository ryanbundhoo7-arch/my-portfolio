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

const contact = () => region('Contact')
const field = (label: string) => within(contact()).getByLabelText(label) as HTMLInputElement | HTMLTextAreaElement
const send = () => within(contact()).getByRole('button', { name: 'Send' })
const invalid = (label: string) => field(label).getAttribute('aria-invalid') === 'true'
const described = (label: string) =>
	(field(label).getAttribute('aria-describedby') ?? '')
		.split(/\s+/)
		.filter(Boolean)
		.map((id) => flat(document.getElementById(id)?.textContent))
const statuses = () => screen.queryAllByRole('status').map((status) => flat(status.textContent))
const fill = async (user: ReturnType<typeof userEvent.setup>, name: string, email: string, message: string) => {
	if (name) await user.type(field('Name'), name)
	if (email) await user.type(field('Email'), email)
	if (message) await user.type(field('Message'), message)
}

describe('the Contact section', () => {
	it('has a form with a name, an email and a message', () => {
		open()
		expect(field('Name')).toBeTruthy()
		expect(field('Email')).toBeTruthy()
		expect(field('Message').tagName).toBe('TEXTAREA')
	})
	it('says what is wrong, next to the field', async () => {
		const user = open()
		await user.click(send())
		expect(described('Name')).toEqual(['Enter your name'])
		expect(described('Email')).toEqual(['Enter a valid email'])
		expect(described('Message')).toEqual(['Enter a message'])
	})
	it('thanks the sender by name', async () => {
		const user = open()
		await fill(user, 'Ana', 'ana@example.com', 'Hello there')
		await user.click(send())
		expect(statuses()).toContain('Thanks, Ana! I will get back to you.')
	})
})

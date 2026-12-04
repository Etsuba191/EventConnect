import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const eventPath = '/events/web-development-workshop'

test('main journey, search, filters, registration validation, and refresh', async ({ page }) => {
  const browserErrors: string[] = []
  page.on('pageerror', (error) => browserErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(message.text())
  })

  await page.goto('/')
  await expect(page).toHaveTitle('Home | EventConnect')
  await expect(page.getByRole('heading', { name: 'Featured Events.' })).toBeVisible()
  await page.getByRole('link', { name: 'Explore Events' }).click()
  await expect(page).toHaveURL(/\/events$/)
  await expect(page.getByRole('article')).toHaveCount(6)

  const search = page.getByRole('searchbox', { name: 'Search events' })
  await search.fill('no-such-event')
  await expect(page.getByRole('status')).toContainText('No events found')
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByRole('article')).toHaveCount(6)

  await page.getByRole('button', { name: 'Technology' }).click()
  await expect(page.getByRole('article')).toHaveCount(2)
  await page.getByLabel('Format').selectOption('Online')
  await page.getByLabel('Price').selectOption('Free')
  await expect(page.getByRole('status')).toContainText('No events found')
  await page.getByRole('button', { name: 'Clear filters' }).click()

  await page.getByRole('article').filter({ hasText: 'Web Development Workshop' }).getByRole('link', { name: /View Details/ }).click()
  await expect(page).toHaveURL(new RegExp(`${eventPath}$`))
  await expect(page).toHaveTitle('Web Development Workshop | EventConnect')

  await page.getByRole('button', { name: 'Register (demo)' }).click()
  await expect(page.getByText('Enter your full name.')).toBeVisible()
  await expect(page.getByText('Enter your email address.')).toBeVisible()
  await page.getByLabel('Full name').fill('Week Five Demo')
  await page.getByLabel('Email address').fill('invalid-email')
  await page.getByRole('button', { name: 'Register (demo)' }).click()
  await expect(page.getByText('Enter a valid email address.')).toBeVisible()
  await page.getByLabel('Email address').fill('week5@example.test')
  await page.getByRole('button', { name: 'Register (demo)' }).click()
  await expect(page.getByRole('status')).toContainText('No registration is sent to a server.')

  await page.reload()
  await expect(page.getByRole('status')).toContainText('Your name and email are saved in this browser only.')
  expect(browserErrors).toEqual([])
})

test('navigation and invalid event URLs remain useful after direct navigation', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation').getByRole('link', { name: 'Events' }).click()
  await expect(page).toHaveURL(/\/events$/)
  await page.getByRole('navigation').getByRole('link', { name: 'About' }).click()
  await expect(page).toHaveURL(/\/about$/)
  await expect(page).toHaveTitle('About | EventConnect')
  await page.getByRole('navigation').getByRole('link', { name: 'Home' }).click()
  await expect(page).toHaveURL(/\/$/)

  await page.goto('/events/not-a-real-event')
  await expect(page.getByRole('heading', { name: 'We could not find that event.' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('link', { name: 'Back to events' })).toHaveAttribute('href', '/events')
  await page.getByRole('link', { name: 'Back to events' }).click()
  await expect(page.getByRole('article')).toHaveCount(6)
})

test('keyboard users can navigate the menu, search, filters, details, and registration', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 })
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Toggle navigation menu' })
  await menu.focus()
  await menu.press('Enter')
  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  await menu.press('Escape')
  await expect(menu).toHaveAttribute('aria-expanded', 'false')

  await page.goto('/events')
  const search = page.getByRole('searchbox', { name: 'Search events' })
  await search.focus()
  await search.pressSequentially('web development')
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByRole('button', { name: 'Technology' }).focus()
  await page.getByRole('button', { name: 'Technology' }).press('Enter')
  await expect(page.getByRole('button', { name: 'Technology' })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('article').getByRole('link', { name: /View Details/ }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new RegExp(`${eventPath}$`))
  const name = page.getByLabel('Full name')
  await name.focus()
  await name.pressSequentially('Keyboard Tester')
  await name.press('Tab')
  await page.keyboard.type('keyboard@example.test')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toContainText('No registration is sent to a server.')
})

test('all main routes have no horizontal overflow at required widths', async ({ page }) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/events', eventPath]) {
      await page.goto(path)
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await expect.poll(() => page.evaluate(() => document.documentElement.clientWidth)).toBe(width)
    }

    if (width === 360) {
      const menu = page.getByRole('button', { name: 'Toggle navigation menu' })
      await menu.click()
      await expect(menu).toHaveAttribute('aria-expanded', 'true')
      await expect(page.getByRole('navigation').getByRole('link', { name: 'Events' })).toBeVisible()
      await page.getByRole('navigation').getByRole('link', { name: 'Events' }).click()
      await expect(menu).toHaveAttribute('aria-expanded', 'false')
    }
  }
})

test('Home, Events, and Event Details have no axe WCAG A/AA violations', async ({ page }) => {
  for (const path of ['/', '/events', eventPath]) {
    await page.goto(path)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(results.violations, `${path}: ${results.violations.map((violation) => violation.id).join(', ')}`).toEqual([])
  }
})

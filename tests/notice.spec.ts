import { test, expect, type Page } from '@playwright/test'

async function checkFooter(page: Page) {
  const footer = page.getByRole('contentinfo')
  await expect(footer).toHaveCount(1)
  await expect(footer.getByRole('link')).toHaveCount(3)
  // Check actual positions before any clicks or focus changes can auto-scroll.
  await expect.poll(() => footer.evaluate((el) => {
    const rect = el.getBoundingClientRect()
    if (Math.abs(rect.bottom - window.innerHeight) > 1 || rect.height > 62) return false
    return Array.from(el.querySelectorAll('a')).every((a) => {
      const r = a.getBoundingClientRect()
      const target = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return r.left >= 0 && r.right <= window.innerWidth && r.height >= 44 && a.contains(target)
    })
  })).toBe(true)
}

test('Privacy, terms and help are reachable from every entry point', async ({ page }) => {
  for (const path of ['/', '/demo', '/app', '/invite', '/p/demo', '/privacy', '/terms', '/contact', '/p/ab']) {
    await page.goto(path)
    await checkFooter(page)
    const footer = page.getByRole('contentinfo', { name: 'Role Trail information' })
    await expect(footer.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy')
    await expect(footer.getByRole('link', { name: 'Terms of Use' })).toHaveAttribute('href', '/terms')
    await expect(footer.getByRole('link', { name: /accessibility/ })).toHaveAttribute('href', '/contact')
    if (path === '/app' || path === '/invite') {
      await expect(page.locator('main a[href="/privacy"]')).toBeVisible()
      await expect(page.locator('body')).not.toContainText('Create account')
    }
  }
})

test('The mobile footer stays reachable through long job lists and all workspace sections', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 660 })
  await page.goto('/demo')
  await page.waitForLoadState('networkidle')
  await checkFooter(page)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2))
  await checkFooter(page)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await checkFooter(page)
  const lastJob = page.locator('.job-card').last()
  await expect(lastJob).toBeInViewport({ ratio: 0.99 })
  for (const name of ['Applications', 'Documents', 'Portfolio', 'Job explorer']) {
    const tab = page.getByRole('button', { name, exact: true })
    await tab.click()
    await expect(tab).toHaveAttribute('aria-current', 'page')
    await checkFooter(page)
  }
  const footer = page.getByRole('contentinfo')
  for (const [label, href] of [['Privacy Policy', 'privacy'], ['Terms of Use', 'terms'], ['Contact', 'contact']]) {
    await footer.getByRole('link', { name: label }).click()
    await expect(page).toHaveURL('/' + href)
    await checkFooter(page)
  }
})

test('The notices fit small screens and keyboard users can reach request links', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  for (const path of ['/privacy', '/terms', '/contact', '/invite', '/app']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  }
  await page.goto('/privacy')
  await page.getByRole('link', { name: 'Public portfolios' }).click()
  await expect(page).toHaveURL(/#publishing$/)
  const link = page.getByRole('link', { name: 'Send a private request' })
  await link.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Contact Role Trail' })).toBeVisible()
})

test('Activating with a code acknowledges the linked terms without extra checkboxes', async ({ page, request }) => {
  test.skip(!process.env.CI, 'Uses the CI-only local Supabase fixture')
  const invalid = await request.post('/api/auth', {
    data: { action: 'register', email: 'viewer@example.test', password: 'placeholder for test' },
    headers: { origin: 'http://localhost:3131' },
  })
  expect(invalid.status()).toBe(400)
  await page.goto('/app')
  await page.getByRole('link', { name: /Have an invitation/ }).click()
  await expect(page).toHaveURL(/\/invite$/)
  await page.getByLabel('Email', { exact: true }).fill('invited@example.test')
  await page.getByLabel('One-time code').fill('012345')
  await page.getByLabel('Choose a password').fill('placeholder for test')
  const submit = page.getByRole('button', { name: 'Activate workspace' })
  await expect(page.locator('form input[type="checkbox"]')).toHaveCount(0)
  await expect(page.locator('#activation-terms')).toContainText('at least 16')
  await expect(page.locator('#activation-terms a')).toHaveAttribute('href', '/terms')
  await expect(submit).toHaveAccessibleDescription(/at least 16.*Terms of Use/)
  await submit.click()
  await expect(page.locator('form').getByRole('alert')).toContainText('Check the invited email')
  await page.getByLabel('One-time code').fill('456789')
  await submit.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/app$/)
  await expect(page.getByRole('heading', { name: 'Job explorer' })).toBeVisible()
  for (const name of ['Job explorer', 'Applications', 'Documents', 'Portfolio']) {
    const tab = page.getByRole('button', { name, exact: true })
    await tab.click()
    await expect(tab).toHaveAttribute('aria-current', 'page')
    await checkFooter(page)
  }
  await page.getByLabel('Display name').fill('Test member')
  await page.getByLabel('Professional headline').fill('Engineer')
  await page.getByLabel('Portfolio address').fill('test-member')
  await page.getByRole('button', { name: /Preview & publish/ }).click()
  await expect(page.getByRole('dialog')).toContainText('Anyone can read and copy this page.')
})

test('Public access information reflects the invitation age', async ({ page }) => {
  for (const path of ['/app', '/terms', '/privacy']) {
    await page.goto(path)
    const main = page.locator('main')
    await expect(main).toContainText('16')
    await expect(main).not.toContainText(/18 or older|invited adults|18 and older/)
  }
})

test('Anyone can file a private request without signing in', async ({ page }) => {
  test.skip(!process.env.CI, 'Uses the CI-only local Supabase fixture')
  await page.goto('/contact')
  await page.getByLabel('Topic').selectOption('accessibility')
  await page.getByLabel('Reply email').fill('visitor@example.test')
  await page.getByLabel('Message', { exact: true }).fill('Please send another format.')
  await page.getByRole('button', { name: 'Send request' }).click()
  await expect(page.getByRole('status')).toContainText('Request received')
  expect(page.url()).not.toContain('visitor')
})

test('The footer leaves the end of the sign-in form clear and stays off printed portfolios', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 630 })
  await page.goto('/app')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await checkFooter(page)
  const footer = page.getByRole('contentinfo')
  const link = page.locator('main a[href="/demo"]')
  await expect(link).toBeVisible()
  const end = await link.boundingBox()
  const bar = await footer.boundingBox()
  expect(end!.y + end!.height).toBeLessThanOrEqual(bar!.y)
  await page.goto('/p/demo')
  await checkFooter(page)
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.site-footer')).toBeHidden()
})

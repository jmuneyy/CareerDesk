import { test, expect } from '@playwright/test'
test.beforeEach(async ({ page }) => {
  await page.goto('/demo')
  await expect(page.getByRole('heading', { name: 'Job explorer' })).toBeVisible()
  await page.waitForLoadState('networkidle')
})
test('Search, save, add, track and reset a job', async ({ page }) => {
  await page.getByRole('searchbox').fill('Forma')
  await expect(page.locator('.job-card')).toHaveCount(2)
  await page
    .locator('.role-list')
    .getByRole('button', { name: 'Save Product Designer, Growth at Forma', exact: true })
    .click()
  await page.getByRole('button', { name: 'Saved', exact: true }).click()
  await expect(page.locator('.job-card')).toHaveCount(1)
  await page.getByRole('button', { name: 'Add job' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Job title').fill('Portfolio Engineer')
  await dialog.getByLabel('Company').fill('Fictional Studio')
  await dialog.getByRole('button', { name: 'Add job' }).click()
  await expect(page.getByRole('heading', { name: 'Portfolio Engineer' })).toBeVisible()
  await page.getByText('Track application', { exact: true }).click()
  await dialog.getByRole('combobox', { name: 'Stage', exact: true }).selectOption('Applied')
  await dialog.getByRole('checkbox').check()
  await dialog.getByRole('button', { name: 'Start tracking' }).click()
  await expect(page.locator('.app-row').filter({ hasText: 'Portfolio Engineer' })).toContainText(
    'Applied',
  )
  await page.reload()
  await page.getByRole('button', { name: 'Applications' }).click()
  await expect(page.locator('.app-row').filter({ hasText: 'Portfolio Engineer' })).toHaveCount(1)
  await page.locator('.demo-pill').click()
  await page.getByRole('button', { name: 'Reset demo' }).click()
  await dialog.getByRole('button', { name: 'Reset demo' }).click()
  await expect(page.locator('.job-card')).toHaveCount(12)
})
test('Role-specific drafts preserve the master, version history and download', async ({ page }) => {
  await page.getByText('Create document', { exact: true }).click()
  await page.getByRole('button', { name: 'Create draft' }).click()
  const editor = page.getByLabel('Document text')
  await expect(editor).toHaveValue(/Senior Designer/)
  await editor.fill('Reviewed example résumé')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Save version' }).click()
  await expect(page.getByText('Version history (2)')).toBeVisible()
  await page.getByRole('button', { name: 'Export DOCX' }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download DOCX' }).click()
  expect((await download).suggestedFilename()).toContain('.docx')
  await page.locator('.app-row').last().click()
  await expect(editor).toHaveValue(/Senior Designer/)
})
test('Portfolio preview projects cannot change the example link', async ({ page }) => {
  await page.getByRole('button', { name: 'Portfolio' }).click()
  await page.getByLabel('Display name').fill('Demo change')
  await page.getByRole('button', { name: 'Preview' }).click()
  await expect(page.getByRole('dialog')).toContainText('Demo change')
  await expect(page.getByRole('dialog')).not.toContainText('Research diary')
  await page.goto('/p/demo')
  await expect(page.getByRole('heading', { name: 'Alex Morgan' })).toBeVisible()
  await expect(page.locator('body')).not.toContainText('Demo change')
  await expect(page.locator('body')).not.toContainText('Research diary')
})
test('Mobile detail returns to the filtered list', async ({ page }) => {
  for (const width of [320, 375, 390, 768, 820, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('searchbox').fill('Orbit Studio')
  await page.locator('.job-pick').first().click()
  await expect(page.getByRole('heading', { name: 'Design Systems Lead' })).toBeVisible()
  await page.getByText('Back to jobs').click()
  await expect(page.getByRole('searchbox')).toHaveValue('Orbit Studio')
  await expect(page.locator('.job-card')).toHaveCount(1)
})
test('Private API denies unsigned clients and cross-site writes', async ({ request }) => {
  const response = await request.get('/api/desk')
  expect([401, 503]).toContain(response.status())
  expect(
    (
      await request.post('/api/portfolio', { data: {}, headers: { origin: 'https://example.invalid' } })
    ).status(),
  ).toBe(403)
})

test('Role Trail identifies the demo, workspace and public portfolio', async ({ page }) => {
  for (const [path, title] of [
    ['/demo', 'Interactive demo'],
    ['/app', 'Private workspace'],
    ['/p/demo', 'Portfolio'],
  ]) {
    await page.goto(path)
    await expect(page).toHaveTitle(title + ' · Role Trail')
    await expect(page.getByRole('link', { name: 'Role Trail home' })).toBeVisible()
    await expect(page.locator('body')).not.toContainText(/careerdesk/i)
  }
  await expect(page.getByText('Built with Role Trail')).toBeVisible()
})

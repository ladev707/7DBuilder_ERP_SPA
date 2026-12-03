import { test, expect } from '@playwright/test'

// See here how to get started:
// https://playwright.dev/docs/intro
test('visits the app root url and resource pages', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Users' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Customers' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Editor' })).toBeVisible()

  await page.getByRole('link', { name: 'Users' }).click()
  await expect(page.locator('h1')).toHaveText('Users')

  await page.getByRole('link', { name: 'Customers' }).click()
  await expect(page.locator('h1')).toHaveText('Customers')

  await page.getByRole('link', { name: 'Editor' }).click()
  await expect(page.locator('h1')).toHaveText('Editor')
})

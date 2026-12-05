import { test, expect } from '@playwright/test';

const banner = '[data-language-suggestion]';

for (const [locale, target] of [['fr-MA', null], ['en-GB', 'en'], ['ar-MA', 'ar'], ['es-ES', null]]) {
  test.describe(locale, () => {
    test.use({ locale });
    test('renders the French root and suggests a supported language only', async ({ page }) => {
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await expect(page).toHaveURL(/\/$/);
      await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
      await expect(page.locator('h1')).toHaveCount(1);
      if (!target) {
        await expect(page.locator(banner)).toBeHidden();
      } else {
        await expect(page.locator(banner)).toBeVisible();
        await page.locator('[data-language-accept]').click();
        await expect(page).toHaveURL(new RegExp(`/${target}$`));
        await expect(page.locator('html')).toHaveAttribute('dir', target === 'ar' ? 'rtl' : 'ltr');
        await page.reload({ waitUntil: 'domcontentloaded' });
        await expect(page.locator(banner)).toBeHidden();
        expect(await page.evaluate(() => localStorage.getItem('morocco-kit:language'))).toBe(target);
        await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'Morocco Kit');
      }
      expect(errors).toEqual([]);
    });
  });
}

test.describe('suggestion and preference', () => {
  test.use({ locale: 'en-US' });
  test('dismisses for this session, including after navigation', async ({ page }) => {
    await page.goto('/fr');
    await page.locator('[data-language-dismiss]').click();
    await expect(page.locator(banner)).toBeHidden();
    await page.goto('/fr/guides');
    await expect(page.locator(banner)).toBeHidden();
  });
  test('works when browser storage is unavailable', async ({ page }) => {
    await page.addInitScript(() => {
      for (const key of ['sessionStorage', 'localStorage']) {
        Object.defineProperty(window, key, { get() { throw new DOMException('Storage disabled', 'SecurityError'); } });
      }
    });
    await page.goto('/fr');
    await page.locator('[data-language-accept]').click();
    await expect(page).toHaveURL(/\/en$/);
  });
});

test('keeps the equivalent article, query and fragment with keyboard navigation', async ({ page }) => {
  await page.goto('/fr/villes/dakhla?utm_source=tests#spots');
  const menu = page.locator('header [data-lang-switcher]');
  await menu.locator('summary').focus();
  await page.keyboard.press('Enter');
  const links = menu.locator('a[data-lang-link]');
  await expect(links).toHaveCount(3);
  await menu.locator('[data-lang-link="en"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/en\/cities\/dakhla\?utm_source=tests#spots$/);
  await expect(page.locator('footer [data-lang-link="fr"]')).toHaveAttribute('href', /\/fr\/villes\/dakhla\?utm_source=tests#spots$/);
});

test('preserves RTL, layout and canonical equivalents on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('header [data-lang-switcher] summary')).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/ar$/);
  await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', /\/fr$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.goto('/ar/muhawwil-al-yuru-ila-al-dirham');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const amount = page.locator('input[type="number"][name="amount"]');
  await amount.fill('123.45');
  await expect(amount).toHaveValue('123.45');
  await expect(amount).toHaveCSS('direction', 'ltr');
});

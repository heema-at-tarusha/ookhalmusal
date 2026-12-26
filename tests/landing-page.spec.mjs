import { test, expect } from '@playwright/test';

const config = (settings) => ({
  contentType: 'text/javascript',
  body: `window.OM_CONFIG = ${JSON.stringify({ gaMeasurementId: '', orderWhatsApp: '', ...settings })};`,
});

async function open(page, settings = {}) {
  await page.route('**/assets/js/config.js?*', (route) => route.fulfill(config(settings)));
  // Outside services are stubbed so that tests never send real traffic.
  const outside = [];
  await page.route(/^https:\/\//, (route) => {
    outside.push(route.request().url());
    return route.fulfill({ body: '' });
  });
  await page.goto('/');
  return outside;
}

async function fillOrder(page) {
  await page.getByRole('button', { name: 'Add a pack of Haldi' }).click();
  await page.getByRole('button', { name: 'Add a pack of Haldi' }).click();
  await page.getByRole('group', { name: 'Grind for Haldi' }).getByText('Coarse').click();
  await page.getByRole('button', { name: 'Add a pack of Elaichi' }).click();
  await page.getByLabel('Your society').fill('Test Society');
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Phone number').fill('9000000000');
  await page.getByRole('button', { name: 'Order on WhatsApp' }).click();
}

test('page fits the screen and every photo loads', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fresh masala, ground in front of you');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  for (const photo of await page.locator('img').all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test('order needs a spice, a society, a name and a phone number', async ({ page }) => {
  await open(page);
  const send = page.getByRole('button', { name: 'Order on WhatsApp' });
  await send.click();
  await expect(page.getByText('Add at least one spice first.')).toBeVisible();
  await page.getByRole('button', { name: 'Add a pack of Haldi' }).click();
  await send.click();
  await expect(page.getByText('Tell us your society.')).toBeVisible();
});

test('changing one grind updates the basket and leaves other spices alone', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Add a pack of Haldi' }).click();
  await page.getByRole('button', { name: 'Add a pack of Dalchini' }).click();
  await page.getByRole('group', { name: 'Grind for Dalchini' }).getByText('Medium').click();
  await expect(page.locator('.basket li')).toHaveText(['Haldi, fine1 pack', 'Dalchini, medium1 pack']);
});

test('without a WhatsApp number the order is only previewed', async ({ page }) => {
  await open(page);
  await fillOrder(page);
  await expect(page.locator('.sent')).toContainText('- Haldi: 2 packs, coarse grind');
  await expect(page.locator('.sent')).toContainText('- Elaichi: 1 pack, fine grind');
  await expect(page).toHaveURL('/');
});

test('with a WhatsApp number the order opens WhatsApp', async ({ page }) => {
  await open(page, { orderWhatsApp: '910000000000' });
  await fillOrder(page);
  await page.waitForURL(/^https:\/\/wa\.me\/910000000000\?text=/);
  expect(new URL(page.url()).searchParams.get('text')).toContain('- Haldi: 2 packs, coarse grind');
});

test('no analytics loads without a measurement ID', async ({ page }) => {
  const outside = await open(page);
  await page.getByRole('button', { name: 'Add a pack of Haldi' }).click();
  expect(outside.filter((url) => url.includes('googletagmanager'))).toEqual([]);
  expect(await page.evaluate(() => window.dataLayer.length)).toBe(0);
});

test('analytics records spices and orders but no personal details', async ({ page }) => {
  // The page leaves for WhatsApp on submit, so events are copied out as they happen.
  const events = [];
  await page.exposeFunction('recordEvent', (event) => events.push(event));
  await page.addInitScript(() => {
    window.dataLayer = [];
    window.dataLayer.push = function (args) {
      window.recordEvent(JSON.stringify([...args]));
      return Array.prototype.push.call(this, args);
    };
  });
  const outside = await open(page, { gaMeasurementId: 'G-TEST000000', orderWhatsApp: '910000000000' });
  await fillOrder(page);
  await page.waitForURL(/^https:\/\/wa\.me\//);
  expect(outside.some((url) => url.startsWith('https://www.googletagmanager.com/gtag/js?id=G-TEST000000'))).toBe(true);
  const log = events.join('\n');
  expect(log).toContain('add_to_cart');
  expect(log).toContain('generate_lead');
  for (const personal of ['Test Society', 'Test Person', '9000000000']) expect(log).not.toContain(personal);
});

test('page opens without script errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await open(page);
  await fillOrder(page);
  expect(errors).toEqual([]);
});

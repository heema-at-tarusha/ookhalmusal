import { AxeBuilder } from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

const problems = async (page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`);
};

test('page meets WCAG 2.1 AA checks, empty and with a basket', async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '' }));
  await page.goto('/');
  expect(await problems(page)).toEqual([]);
  await page.getByRole('button', { name: 'Add a pack of Haldi' }).click();
  await page.getByRole('button', { name: 'Order on WhatsApp' }).click();
  expect(await problems(page)).toEqual([]);
});

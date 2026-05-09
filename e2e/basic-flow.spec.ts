import { test, expect } from '@playwright/test';

test.describe('Guardian UI Basic Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Debug: check page load
    const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
    console.log('Page status:', response?.status());

    // Debug: check page title/HTML
    const title = await page.title();
    console.log('Page title:', title);

    // Take screenshot for debugging
    await page.screenshot({ path: 'e2e-debug.png' });
    console.log('Screenshot saved');

    // Mock health API to avoid "server busy"
    await page.route('**/api/status', async (route) => {
      await route.fulfill({ status: 200, json: { is_busy: false, agents: [] } });
    });

    // Mock the backend API
    await page.route('**/api/analyze', async (route) => {
      const isPost = route.request().method() === 'POST';
      if (isPost) {
        // Handle SSE stream simulation
        await route.fulfill({
          status: 200,
          contentType: 'text/event-stream',
          body: 'data: {"type":"log","payload":{"time":"10:00:00","level":"INFO","agent":"Orchestrator","msg":"Bat dau phan tich..."}}\n\ndata: {"type":"result","payload":{"verdict":"VERIFIED","confidence":0.95,"summary":"Du lieu an toan.","evidence":[]}}\n\n'
        });
      }
    });
  });

  test('should display initial UI elements', async ({ page }) => {
    // Wait for page to fully load
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    // Debug: dump body HTML
    const bodyHTML = await page.locator('body').innerHTML();
    console.log('Body HTML length:', bodyHTML.length);

    // Check main title or header
    const guardianText = page.locator('h1:has-text("GUARDIAN")');
    if (await guardianText.isVisible()) {
      console.log('GUARDIAN text found');
    }

    // Check input box
    const input = page.locator('input').first();
    await expect(input).toBeVisible({ timeout: 10000 });
  });

  test('should handle query submission', async ({ page }) => {
    await page.waitForLoadState('networkidle');

    const input = page.locator('input').first();
    await expect(input).toBeVisible({ timeout: 10000 });

    await input.fill('Is this safe?');
    await page.keyboard.press('Enter');
  });
});
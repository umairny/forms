import { expect, test } from '@playwright/test';

test.describe('FormForge Studio E2E', () => {
  test('create from preset, edit card, undo, and preview fillable PDF', async ({ page }) => {
    await page.goto('/');

    // 1. Fresh visit opens the Starter Preset picker; select "Client Intake"
    const picker = page.getByRole('dialog', { name: /choose a starting preset/i });
    await expect(picker).toBeVisible();
    await picker.getByRole('button', { name: /client intake/i }).click();
    await expect(picker).toBeHidden();

    // 2. Edit the first card's title inline on the canvas
    const cardTitleInput = page.getByRole('textbox', { name: 'Card title' }).first();
    await expect(cardTitleInput).toHaveValue('Client Details');
    await cardTitleInput.fill('Patient Profile');
    await expect(cardTitleInput).toHaveValue('Patient Profile');

    // 3. Undo restores the previous card title
    const undoBtn = page.getByRole('button', { name: /undo/i });
    await expect(undoBtn).toBeEnabled();
    await undoBtn.click();
    await expect(cardTitleInput).toHaveValue('Client Details');

    // 4. Open Live PDF Preview & verify preflight + rendered PDF iframe
    await page.getByRole('button', { name: /preview pdf/i }).click();
    const previewDialog = page.getByRole('dialog', {
      name: /fillable pdf preview/i,
    });
    await expect(previewDialog).toBeVisible();
    await expect(previewDialog.getByText(/all checks passed/i)).toBeVisible();
    const iframe = previewDialog.locator('iframe[title="Fillable PDF preview"]');
    await expect(iframe).toBeVisible({ timeout: 20_000 });
    await expect(iframe).toHaveAttribute('src', /^blob:/);

    // 5. Escape closes the preview modal
    await page.keyboard.press('Escape');
    await expect(previewDialog).toBeHidden();
  });

  test('Fill Mode auto-calculates quotes and A4/Watermark/Multi-Pack work cleanly', async ({
    page,
  }) => {
    await page.goto('/');
    const picker = page.getByRole('dialog', { name: /choose a starting preset/i });
    await picker.getByRole('button', { name: /quote & invoice/i }).click();
    await expect(picker).toBeHidden();

    // Switch to Fill Mode and enter Qty = 2, Rate = 125 -> Amount = 250.00
    await page.getByRole('button', { name: /^fill$/i }).click();
    await expect(page.getByText(/test fill mode/i)).toBeVisible();
    const qtyInput = page.getByRole('textbox', { name: /row 1 qty/i }).first();
    const rateInput = page.getByRole('textbox', { name: /row 1 rate/i }).first();
    const amtInput = page.getByRole('textbox', { name: /row 1 amount/i }).first();
    await qtyInput.fill('2');
    await rateInput.fill('125');
    await expect(amtInput).toHaveValue('250.00');

    // Switch back to Edit Mode, switch to A4 + DRAFT watermark
    await page.getByRole('button', { name: /^edit$/i }).click();
    await page.getByRole('button', { name: /^a4$/i }).click();
    await page.getByRole('button', { name: /^draft$/i }).click();
    await expect(page.getByLabel('Page watermark text')).toHaveValue('DRAFT');

    // Add a second pack via My Packs -> + New Pack
    await page.getByRole('button', { name: /new pack/i }).click();
    await picker.getByRole('button', { name: /client intake/i }).click();
    await expect(page.getByLabel('Active pack name')).toHaveValue('Client Intake');
  });

  test('mobile viewport renders without horizontal overflow and switches tabs cleanly', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const picker = page.getByRole('dialog', { name: /choose a starting preset/i });
    await picker.getByRole('button', { name: /client intake/i }).click();
    await expect(picker).toBeHidden();

    // Verify no horizontal overflow on the root document
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2,
    );
    expect(overflow).toBe(true);

    // Bottom nav switches to Inspector and Setup cleanly
    const nav = page.getByRole('navigation', { name: /workspace panels/i });
    await expect(nav).toBeVisible();
    await nav.getByRole('button', { name: /inspector/i }).click();
    await expect(page.getByRole('heading', { name: /page inspector/i })).toBeVisible();
    await nav.getByRole('button', { name: /setup/i }).click();
    await expect(page.getByRole('heading', { name: /my packs/i })).toBeVisible();
  });
});

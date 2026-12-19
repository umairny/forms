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
});

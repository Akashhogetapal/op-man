import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('OP-MAN Playground Smoke & A11y', () => {
  test('loads all 21 cards with zero console errors or page errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.locator('article.card')).toHaveCount(21);
    await expect(page.locator('.use-tip-btn')).toHaveCount(21);

    // Hovering a card's top-right "?" icon reveals its real-world web use-case tooltip
    const firstTipBtn = page.locator('.use-tip-btn').first();
    await firstTipBtn.hover();
    await expect(page.locator('#use-tip-pop-1')).toBeVisible();
    await expect(page.locator('#use-tip-pop-1')).toContainText('USE AS');
    expect(errors).toEqual([]);
  });

  test('chapter category filter tabs & live search filter cleanly and restore all 21 controls', async ({ page }) => {
    await page.goto('/');

    await page.locator('.chapter-tab[data-filter="inputs"]').click();
    await expect(page.locator('article.card:not([hidden])')).toHaveCount(6);

    await page.locator('.chapter-tab[data-filter="actions"]').click();
    await expect(page.locator('article.card:not([hidden])')).toHaveCount(6);

    await page.locator('.chapter-tab[data-filter="feedback"]').click();
    await expect(page.locator('article.card:not([hidden])')).toHaveCount(4);

    await page.locator('.chapter-tab[data-filter="panels"]').click();
    await expect(page.locator('article.card:not([hidden])')).toHaveCount(5);

    await page.locator('.chapter-tab[data-filter="all"]').click();
    await expect(page.locator('article.card:not([hidden])')).toHaveCount(21);

    // Search by real-world use case ("checkout") finds #02 and #21 Payment Verify Vault
    await page.locator('#control-search').fill('payment');
    await expect(page.locator('article.card:not([hidden])')).toHaveCount(1);
    await page.locator('#control-search').fill('');
    await expect(page.locator('article.card:not([hidden])')).toHaveCount(21);
  });

  test('#21 Payment Verify Vault transitions from checkout to big VERIFIED masterpiece state', async ({ page }) => {
    await page.goto('/');
    const payCard = page.locator('#demo-payment');
    await payCard.locator('.pay-btn').click();
    await expect(payCard.locator('.vault')).toHaveClass(/is-verified/, { timeout: 2500 });
    await expect(payCard.locator('.verified-word')).toHaveText('VERIFIED');
    await expect(page.locator('#payment-readout')).toContainText('✓ OPM-');
  });

  for (const width of [320, 390, 768, 1440]) {
    test(`zero horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/');
      const ok = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
      expect(ok).toBe(true);
    });
  }

  for (const width of [1440, 390]) {
    test(`axe-core reports 0 violations at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/');
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test('touch targets are >= 44px tall on 390px mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const metrics = await page.evaluate(() => {
      const h = (sel: string) => Math.round(document.querySelector(sel)!.getBoundingClientRect().height);
      const hitH = (sel: string) => {
        const el = document.querySelector(sel)!;
        const r = el.getBoundingClientRect();
        const after = getComputedStyle(el, '::after');
        const top = parseFloat(after.top) || 0;
        const bottom = parseFloat(after.bottom) || 0;
        return Math.round(r.height - top - bottom);
      };
      return {
        secretPill: h('.secret-pill'),
        randomBtn: h('.random-btn'),
        sfxCore: h('.sfx-core'),
        chapterTab: h('.chapter-tab'),
        searchInput: h('.search-input'),
        kanjiBtn: h('.kanji-toggle'),
        copyHit: hitH('.code-copy-btn'),
        aiHit: hitH('.ai-prompt-btn'),
        replayHit: hitH('.replay-btn'),
        useTipHit: hitH('.use-tip-btn'),
      };
    });

    expect(metrics.secretPill).toBeGreaterThanOrEqual(44);
    expect(metrics.randomBtn).toBeGreaterThanOrEqual(44);
    expect(metrics.sfxCore).toBeGreaterThanOrEqual(44);
    expect(metrics.chapterTab).toBeGreaterThanOrEqual(44);
    expect(metrics.searchInput).toBeGreaterThanOrEqual(44);
    expect(metrics.kanjiBtn).toBeGreaterThanOrEqual(44);
    expect(metrics.copyHit).toBeGreaterThanOrEqual(44);
    expect(metrics.aiHit).toBeGreaterThanOrEqual(44);
    expect(metrics.replayHit).toBeGreaterThanOrEqual(44);
    expect(metrics.useTipHit).toBeGreaterThanOrEqual(44);
  });

  test('easter egg regressions, modal focus/Escape, Serious Mode & cheat sheet', async ({ page }) => {
    await page.goto('/');

    // Typing "done" or "phone" must NOT trigger the ONE modal
    await page.keyboard.type('done');
    await expect(page.locator('.op-impact-modal')).toHaveCount(0);
    await page.waitForTimeout(850);

    // Typing "phone" then immediately "serious" (<800ms) must NOT trigger ONE, MUST trigger Serious Mode
    await page.keyboard.type('phoneserious');
    await expect(page.locator('.op-impact-modal')).toHaveCount(0);
    await expect(page.locator('html')).toHaveClass(/is-serious-mode/);
    await page.waitForTimeout(850);

    // Typing "one" opens the OK. modal, focuses primary button, sets .page inert, and Escape closes + restores focus
    await page.keyboard.type('one');
    await expect(page.locator('.op-impact-title')).toHaveText('OK.');
    expect(await page.evaluate(() => (document.querySelector('.page') as HTMLElement)?.inert)).toBe(true);
    expect(await page.evaluate(() => document.activeElement?.matches('.op-impact-btn'))).toBe(true);

    await page.keyboard.press('Escape');
    await expect(page.locator('.op-impact-modal')).toHaveCount(0);
    expect(await page.evaluate(() => (document.querySelector('.page') as HTMLElement)?.inert)).toBe(false);

    // Pressing ? opens the SHORTCUTS cheat sheet modal
    await page.keyboard.press('?');
    await expect(page.locator('.op-impact-title')).toHaveText('SHORTCUTS');
    await page.keyboard.press('Escape');
    await expect(page.locator('.op-impact-modal')).toHaveCount(0);
  });

  test('interacting with all 21 controls marks badges cleared and opens S-CLASS HERO finale', async ({ page }) => {
    await page.goto('/');
    const stages = page.locator('.card .card-stage');
    const count = await stages.count();
    expect(count).toBe(21);

    for (let i = 0; i < count; i++) {
      await stages.nth(i).dispatchEvent('pointerdown');
      const badge = page.locator('.card .badge').nth(i);
      await expect(badge).toContainText('✓ #');
      await expect(page.locator('#cleared-count')).toHaveText(`${i + 1}/21`);
    }

    await expect(page.locator('.op-impact-modal')).toBeVisible();
    await expect(page.locator('.op-impact-title')).toHaveText('ONE PUNCH!');
    await expect(page.locator('.op-share-rank')).toHaveText('S-CLASS HERO');
  });
});

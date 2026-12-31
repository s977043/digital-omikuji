import { test, expect } from "@playwright/test";

const gods = ["恵比寿", "大黒天", "毘沙門天", "弁財天", "福禄寿", "寿老人", "布袋尊"];
const ids = ["ebisu", "daikoku", "bishamonten", "benzaiten", "fukurokuju", "jurojin", "hotei"];
test("七福神7柱は別抽選・専用絵・結果だけのPNG", async ({ page }, info) => {
  test.setTimeout(150000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 402, height: 690 });
  await page.goto("/");
  await page.getByRole("button", { name: /保存しないモードへ/ }).click();
  await page.getByRole("radio", { name: "七福神巡り", exact: true }).click();
  await page.evaluate(() =>
    Object.defineProperty(navigator, "canShare", { configurable: true, value: () => false })
  );
  for (let i = 0; i < 7; i++) {
    await page.evaluate(
      (v) => {
        Math.random = () => v;
      },
      (i + 0.5) / 7
    );
    await page.getByRole("button", { name: "タップして引く", exact: true }).click();
    await page.getByRole("button", { name: "おみくじを開く", exact: true }).click();
    const card = page.getByTestId("share-card");
    await expect(
      card.getByRole("heading", { name: `福を授ける神様は${gods[i]}` })
    ).toBeInViewport();
    await expect(card.getByRole("heading", { name: /運勢は/ })).toHaveCount(0);
    await expect(card.getByText(/ご利益：/)).toBeVisible();
    await expect(card.getByText("福を招く一歩")).toBeVisible();
    const portrait = card.getByTestId("deity-portrait");
    await expect(portrait).toBeVisible();
    const image = portrait.locator("img");
    await expect(image).toHaveAttribute("alt", `${gods[i]}の和風イラスト`);
    await expect
      .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
    await expect(card.getByRole("button")).toHaveCount(0);
    await page.getByRole("button", { name: "シェア", exact: true }).click();
    const save = page.getByRole("link", { name: "画像を保存", exact: true });
    await expect(save).toBeVisible({ timeout: 20000 });
    const [download] = await Promise.all([page.waitForEvent("download"), save.click()]);
    expect(download.suggestedFilename()).toBe(`hatsufuku-${ids[i]}.png`);
    await download.saveAs(info.outputPath(ids[i] + "-share.png"));
    await page.getByRole("button", { name: "もう一枚引く", exact: true }).click();
  }
});

test("6機種相当の短い画面で選択・開封・再抽選を操作できる", async ({ page }) => {
  test.setTimeout(150000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [
    [320, 568],
    [375, 600],
    [390, 650],
    [393, 660],
    [402, 690],
    [430, 760],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "タップして引く", exact: true })
    ).toBeInViewport();
    await page.getByRole("button", { name: /保存しないモードへ/ }).click();
    await expect(page.getByRole("button", { name: "ヘルプ", exact: true })).toBeInViewport();
    const radio = page.getByRole("radio", { name: "七福神巡り", exact: true });
    await radio.click();
    await radio.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "金みくじ", exact: true })).toBeChecked();
    await page.getByRole("radio", { name: "金みくじ", exact: true }).press("ArrowLeft");
    await expect(radio).toBeChecked();
    await expect(radio).toHaveAccessibleDescription("吉凶なし・7柱の福");
    const draw = page.getByRole("button", { name: "タップして引く", exact: true });
    await expect(draw).toBeInViewport();
    await draw.click();
    const open = page.getByRole("button", { name: "おみくじを開く", exact: true });
    await expect(open).toBeInViewport({ timeout: 15000 });
    await open.click();
    await expect(page.getByRole("heading", { name: /福を授ける神様は/ })).toBeInViewport();
    const again = page.getByRole("button", { name: "もう一枚引く", exact: true });
    await again.scrollIntoViewIfNeeded();
    await expect(again).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true
    );
    await again.click();
  }
});

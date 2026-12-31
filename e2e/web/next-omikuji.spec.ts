import { test, expect } from "@playwright/test";

test("結果から次のテーマへ直接進み、今日の一枚を維持する", async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("タップして引く").click();
  await button("おみくじを開く").click();
  const card = page.getByTestId("share-card");
  const title = await card.getByRole("heading", { name: /運勢は/ }).textContent();
  const snapshot = () =>
    page.evaluate(() => [
      localStorage.getItem("omikuji_history_v2"),
      localStorage.getItem("omikuji_last_draw_date"),
    ]);
  const before = await snapshot();
  expect(before.every(Boolean)).toBe(true);
  const next = button("別のおみくじを引く");
  for (const [width, height] of [
    [320, 568],
    [375, 600],
    [390, 650],
    [393, 660],
    [402, 690],
    [430, 760],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(next).toBeInViewport({ ratio: 1 });
    await expect(card.getByRole("heading", { name: /運勢は/ })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true
    );
  }
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(card.getByText("別のおみくじを引く")).toHaveCount(0);
  await next.click();
  await page.getByRole("radio", { name: "七福神巡り", exact: true }).click();
  await button("タップして引く").click();
  await button("おみくじを開く").click();
  await expect(card.getByRole("heading", { name: /福を授ける神様は/ })).toBeInViewport();
  await expect(button("もう一枚引く")).toBeInViewport({ ratio: 1 });
  await button("もう一枚引く").click();
  await button("今日の一枚に戻る").click();
  await button("結果をもう一度見る").click();
  await expect(card.getByRole("heading", { name: /運勢は/ })).toHaveText(title!);
  expect(await snapshot()).toEqual(before);
  await button("結ぶ").click();
  await next.click();
  await expect(page.getByRole("radio", { name: "七福神巡り", exact: true })).toBeVisible();
  expect(await snapshot()).toEqual(before);
});

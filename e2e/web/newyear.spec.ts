import { test, expect } from "@playwright/test";

test("未年の初福：交代すると結果が消え、今日の一枚と履歴は変わらない", async ({ page }) => {
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const saved = () =>
    page.evaluate(() => [
      localStorage.getItem("omikuji_history_v2"),
      localStorage.getItem("omikuji_last_draw_date"),
    ]);

  await expect(page.getByText(/初福 2027.*未年/)).toBeVisible();
  await button("おみくじを引く").click();
  await expect(button("持ち帰る")).toBeVisible({ timeout: 16000 });
  await button("持ち帰る").click();
  await expect(button("結果をもう一度見る")).toBeVisible();
  const before = await saved();
  expect(before.every(Boolean)).toBe(true);
  await button("保存せずに引く").click();
  await expect(page.getByText("この結果は履歴に残りません")).toBeVisible();
  await expect(page.getByRole("heading", { name: "新春おみくじ" })).toBeVisible();
  expect(
    await page.evaluate(() => document.body.scrollWidth <= document.documentElement.clientWidth)
  ).toBe(true);
  await expect(button("履歴を見る")).toHaveCount(0);
  await button("おみくじを引く").click();
  await expect(button("次の人へ")).toBeVisible({ timeout: 16000 });
  await button("次の人へ").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button("今日の一枚に戻る").click();
  await expect(button("結果をもう一度見る")).toBeVisible();
  expect(await saved()).toEqual(before);
});

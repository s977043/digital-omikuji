import { test, expect } from "@playwright/test";

test("ヘルプは両モードから開けて直接URLでも戻れる", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "ヘルプ", exact: true })).toBeInViewport();
  await expect(page.getByText("保存なし・今日の一枚はそのまま")).toBeInViewport();
  await page.getByRole("button", { name: "ヘルプ", exact: true }).click();
  await expect(page.getByRole("heading", { name: "使い方・ヘルプ", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "テーマ別みくじ", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "← 戻る", exact: true }).click();
  await page.getByRole("button", { name: "保存しないモードへ" }).click();
  await page.getByRole("button", { name: "ヘルプ", exact: true }).click();
  await expect(page.getByRole("heading", { name: "使い方・ヘルプ", exact: true })).toBeVisible();
  await page.goto("/help");
  await page.getByRole("button", { name: "← 戻る", exact: true }).click();
  await expect(page.getByRole("heading", { name: "新春おみくじ", exact: true })).toBeVisible();
});

test("五つのテーマとおまかせ、通常を選び、テーマ結果は今日の一枚を変更しない", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const save = () =>
    page.evaluate(() => [
      localStorage.getItem("omikuji_history_v2"),
      localStorage.getItem("omikuji_last_draw_date"),
    ]);
  await button("おみくじを引く").click();
  await button("おみくじを開く").click();
  await button("持ち帰る").click();
  await expect(button("結果をもう一度見る")).toBeVisible();
  const before = await save();
  expect(before.every(Boolean)).toBe(true);
  await page.getByRole("button", { name: /保存しないモードへ/ }).click();
  await expect(page.getByText("勇気を。抽選率は同じ")).toBeInViewport();
  await expect(page.getByRole("button", { name: "ヘルプ", exact: true })).toBeInViewport();
  const themes = ["七福神巡り", "金みくじ", "恋みくじ", "縁みくじ", "強運みくじ"];
  for (const theme of [...themes, "おまかせ"]) {
    await page.getByRole("radio", { name: theme, exact: true }).click();
    await expect(page.getByRole("radio", { name: theme, exact: true })).toHaveAttribute(
      "aria-checked",
      "true"
    );
    await button("おみくじを引く").click();
    await button("おみくじを開く").click();
    const card = page.getByTestId("share-card");
    await expect(card.getByTestId("result-theme")).toBeVisible();
    if (theme === "おまかせ") {
      expect(themes).toContain(await card.getByTestId("result-theme").textContent());
    } else {
      await expect(card.getByTestId("result-theme")).toHaveText(theme);
    }
    await expect(card.getByText("この結果は履歴に残りません。")).toBeVisible();
    if (theme !== "おまかせ" && theme !== "七福神巡り") {
      await expect(card.getByTestId("theme-portrait")).toBeVisible();
      await expect(card.getByTestId("fortune-detail-value")).toHaveCount(3);
      await expect(card.getByText("福を招く一歩")).toBeVisible();
    }
    expect(await save()).toEqual(before);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true
    );
    await button("もう一枚引く").click();
  }
  await page.getByRole("radio", { name: "通常のおみくじ", exact: true }).click();
  await button("おみくじを引く").click();
  await button("おみくじを開く").click();
  await expect(page.getByTestId("share-card").getByTestId("result-theme")).toHaveCount(0);
  await button("結ぶ").click();
  await button("閉じる").click();
  await button("今日の一枚に戻る").click();
  await button("結果をもう一度見る").click();
  await expect(page.getByTestId("share-card").getByTestId("result-theme")).toHaveCount(0);
  expect(await save()).toEqual(before);
  await page.reload();
  await expect(button("結果をもう一度見る")).toBeVisible();
  expect(await save()).toEqual(before);
});

test("iPhone相当の表示領域で開封ボタンと運勢が初期画面に見える", async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 690 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const viewport = page.getByTestId("experience-viewport");
  await page.getByRole("button", { name: "おみくじを引く", exact: true }).click();
  const open = page.getByRole("button", { name: "おみくじを開く", exact: true });
  await expect(open).toBeInViewport();
  const screen = await viewport.boundingBox();
  expect(screen).not.toBeNull();
  expect(screen!.height).toBeLessThanOrEqual(690);
  const button = await open.boundingBox();
  expect(button!.y + button!.height).toBeLessThanOrEqual(680);
  await open.click();
  const heading = page.getByRole("heading", { name: /運勢は/ });
  await expect(heading).toBeInViewport();
  const card = page.getByTestId("share-card");
  const bounds = await card.boundingBox();
  expect(bounds!.y).toBeLessThan(100);
  const keep = page.getByRole("button", { name: "持ち帰る", exact: true });
  await keep.scrollIntoViewIfNeeded();
  await expect(keep).toBeInViewport();
});

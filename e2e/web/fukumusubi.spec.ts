import { test, expect } from "@playwright/test";
const key = "hatsufuku_tree_v1";
test("福結び: 日次の重複防止、テーマの別抽選、永続化、画像保存、消去", async ({ page }, info) => {
  test.setTimeout(150000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 402, height: 690 });
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const count = () =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{"count":0}').count, key);
  const draw = async () => {
    await button("タップして引く").click();
    await button("おみくじを開く").click();
    await expect(page.getByRole("dialog", { name: "おみくじ結果" })).toBeVisible();
  };
  const tie = async (n: number) => {
    await button("結ぶ").click();
    await expect(page.getByTestId("fuku-count")).toHaveText(`結んだ願い ${n}枚`);
    await expect(page.getByTestId("fuku-knot")).toHaveCount(n);
    expect(await count()).toBe(n);
  };
  await draw();
  await tie(1);
  const daily = await page.evaluate(() => localStorage.getItem("omikuji_history_v2"));
  await page.screenshot({ path: info.outputPath("01-tied.png") });
  await button("閉じる").click();
  await button("結果をもう一度見る").click();
  await tie(1);
  await button("別のおみくじを引く").click();
  await page.getByRole("radio", { name: "七福神巡り", exact: true }).click();
  await draw();
  await tie(2);
  await button("別のおみくじを引く").click();
  await page.getByRole("radio", { name: "恋みくじ", exact: true }).click();
  await draw();
  await tie(3);
  expect(await page.evaluate(() => localStorage.getItem("omikuji_history_v2"))).toBe(daily);
  await button("福結びの木を見る").click();
  await expect(page.getByRole("heading", { name: "福結びの木", exact: true })).toBeVisible();
  await expect(page.locator("main").getByTestId("fuku-knot")).toHaveCount(3);
  await page.reload();
  await expect(page.locator("main").getByTestId("fuku-knot")).toHaveCount(3);
  await button("福結びの木をシェア").click();
  const save = page.getByRole("link", { name: "画像を保存", exact: true });
  await expect(save).toBeVisible({ timeout: 20000 });
  const [download] = await Promise.all([page.waitForEvent("download"), save.click()]);
  expect(download.suggestedFilename()).toBe("hatsufuku-fukumusubi.png");
  await download.saveAs(info.outputPath("fukumusubi.png"));
  await button("結び目を消去").click();
  await button("キャンセル").click();
  expect(await count()).toBe(3);
  await button("結び目を消去").click();
  await button("消去する").click();
  await expect(page.locator("main").getByTestId("fuku-knot")).toHaveCount(0);
  expect(await count()).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem("omikuji_history_v2"))).toBe(daily);
});
test("福結び: 6画面サイズ・多く結んだ場合・ホーム導線", async ({ page }, info) => {
  test.setTimeout(90000);
  await page.addInitScript((k) => {
    if (!localStorage.getItem(k))
      localStorage.setItem(k, JSON.stringify({ count: 55, lastDailyId: null }));
  }, key);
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
    const entry = page.getByRole("button", { name: "福結びの木を見る", exact: true });
    await expect(entry).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "タップして引く", exact: true })).toBeInViewport({
      ratio: 1,
    });
    await entry.click();
    await expect(page.getByRole("heading", { name: "福結びの木", exact: true })).toBeInViewport();
    await expect(page.getByText("結んだ願い 55枚", { exact: true })).toBeVisible();
    await expect(page.getByTestId("fuku-knot")).toHaveCount(40);
    await expect(page.getByTestId("fuku-blossom")).toHaveCount(10);
    await expect(
      page.getByRole("button", { name: "福結びの木をシェア", exact: true })
    ).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true
    );
    await expect
      .poll(() =>
        page
          .getByTestId("fuku-tree-art")
          .locator("img")
          .evaluateAll(
            (imgs) =>
              imgs.length > 0 && imgs.every((img) => (img as HTMLImageElement).naturalWidth > 0)
          )
      )
      .toBe(true);
    await page.screenshot({ path: info.outputPath(`tree-${width}.png`) });
  }
});
test("福結び: 持ち帰ると結び目は増えない", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "タップして引く", exact: true }).click();
  await page.getByRole("button", { name: "おみくじを開く", exact: true }).click();
  await page.getByRole("button", { name: "持ち帰る", exact: true }).click();
  await expect(page.getByRole("button", { name: "結果をもう一度見る", exact: true })).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull();
});

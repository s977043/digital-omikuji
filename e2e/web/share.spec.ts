import { test, expect } from "@playwright/test";
import ja from "../../i18n/locales/ja.json";
import en from "../../i18n/locales/en.json";

for (const [locale, copy] of [
  ["ja-JP", ja],
  ["en-US", en],
] as const) {
  test.describe(`share copy ${locale}`, () => {
    test.use({ locale });
    test("shares the displayed fortune without a fixed year or profession", async ({ page }) => {
      const pageErrors: string[] = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));
      // Capture the browser API boundary only; never open a real share target.
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "canShare", { configurable: true, value: () => true });
        Object.defineProperty(navigator, "share", {
          configurable: true,
          value: async (data: ShareData) => {
            (window as unknown as { capturedShare: ShareData }).capturedShare = {
              text: data.text,
              title: data.title,
            };
          },
        });
      });
      await page.goto("/");
      await page.getByRole("button", { name: "タップして引く", exact: true }).click();
      await page.getByRole("button", { name: "おみくじを開く", exact: true }).click();
      const card = page.getByTestId("share-card");
      await expect(card).toBeVisible({ timeout: 20000 });
      await page.getByRole("button", { name: copy.common.share, exact: true }).click();
      await page.getByRole("button", { name: "画像を共有する", exact: true }).click();
      const payload = () =>
        page.evaluate(() => (window as unknown as { capturedShare?: ShareData }).capturedShare);
      await expect.poll(payload, { timeout: 20000 }).toBeTruthy();
      const shared = await payload();
      expect(shared!.title).toBe(copy.fortune.shareTitle);
      expect(shared!.text).toContain(locale === "ja-JP" ? "私の運勢は" : "My fortune is");
      expect(shared!.text).not.toMatch(/エンジニア|engineer|2026|令和八年/i);
      const visible = await card.innerText();
      const displayedLevel = await card.getByLabel(/^運勢は/).innerText();
      expect(Object.values(copy.fortune.levels)).toContain(displayedLevel);
      expect(shared!.text).toContain(`✨ ${displayedLevel} ✨`);
      const messages = Object.values(copy.fortune.messages)
        .flat()
        .filter((value) => visible.includes(value));
      expect(messages).toHaveLength(1);
      expect(shared!.text).toContain(messages[0]);
      expect(shared!.text).toContain("utm_campaign=omikuji");
      expect(pageErrors).toEqual([]);
    });
  });
}

test("iPhone向け共有は準備後の新しいタップで起動し、拒否時も保存できる", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => {
    const w = window as unknown as { shareCalls: { active: boolean; name: string }[] };
    w.shareCalls = [];
    Object.defineProperty(navigator, "canShare", { configurable: true, value: () => true });
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: (data: ShareData) => {
        w.shareCalls.push({
          active: navigator.userActivation.isActive,
          name: data.files?.[0]?.name ?? "",
        });
        return Promise.reject(new DOMException("activation blocked", "NotAllowedError"));
      },
    });
  });
  await page.getByRole("button", { name: "タップして引く", exact: true }).click();
  await page.getByRole("button", { name: "おみくじを開く", exact: true }).click();
  await page.getByRole("button", { name: "シェア", exact: true }).click();
  const save = page.getByRole("link", { name: "画像を保存", exact: true });
  await expect(save).toBeVisible({ timeout: 20000 });
  expect(
    await page.evaluate(() => (window as unknown as { shareCalls: unknown[] }).shareCalls)
  ).toHaveLength(0);
  await page.getByRole("button", { name: "画像を共有する", exact: true }).click();
  await expect(page.getByText("画像を保存するか、画像を開いて長押ししてください。")).toBeVisible();
  expect(
    await page.evaluate(() => (window as unknown as { shareCalls: unknown[] }).shareCalls)
  ).toEqual([{ active: true, name: "omikuji.png" }]);
  const [download] = await Promise.all([page.waitForEvent("download"), save.click()]);
  expect(download.suggestedFilename()).toBe("omikuji.png");
  await expect(
    page.getByRole("link", { name: "画像を開く（長押しで保存）", exact: true })
  ).toHaveAttribute("target", "_blank");
});

test("画像生成失敗でも文章共有の導線を残す", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "タップして引く", exact: true }).click();
  await page.getByRole("button", { name: "おみくじを開く", exact: true }).click();
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.toDataURL = () => {
      throw new Error("capture blocked");
    };
    HTMLCanvasElement.prototype.toBlob = () => {
      throw new Error("capture blocked");
    };
  });
  await page.getByRole("button", { name: "シェア", exact: true }).click();
  await expect(
    page.getByText("画像を作成できませんでした。もう一度お試しください。文章でも共有できます。")
  ).toBeVisible({ timeout: 20000 });
  await expect(page.getByRole("button", { name: "文章とリンクを共有", exact: true })).toBeVisible();
});

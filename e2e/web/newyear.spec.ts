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
  await expect(page.getByText("おみくじを引いています")).toBeVisible();
  await button("おみくじを開く").click({ timeout: 15000 });
  await expect(button("持ち帰る")).toBeVisible({ timeout: 16000 });
  await button("持ち帰る").click();
  await expect(page.getByText("今日の一枚を持ち帰ります", { exact: false })).toBeVisible();
  await expect(page.getByText("小さな福を、今日のお守りに。")).toBeVisible();
  await expect(button("結果をもう一度見る")).toBeVisible();
  const before = await saved();
  expect(before.every(Boolean)).toBe(true);
  await page.getByRole("button", { name: /保存しないモードへ/ }).click();
  await button("音声をオンにする").click();
  await expect(button("音声をオフにする")).toBeVisible();
  await button("音声をオフにする").click();
  await expect(page.getByText("この結果は履歴に残りません")).toBeVisible();
  await expect(page.getByRole("heading", { name: "新春おみくじ" })).toBeVisible();
  expect(
    await page.evaluate(() => document.body.scrollWidth <= document.documentElement.clientWidth)
  ).toBe(true);
  await expect(button("履歴を見る")).toHaveCount(0);
  await button("おみくじを引く").click();
  await button("おみくじを開く").click({ timeout: 15000 });
  await expect(button("次の人へ")).toBeVisible({ timeout: 16000 });
  await button("次の人へ").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button("今日の一枚に戻る").click();
  await expect(button("結果をもう一度見る")).toBeVisible();
  expect(await saved()).toEqual(before);
});

test("動きの許可は操作後のみ、単発の衝撃では引かず、2回で抽選する", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "maxTouchPoints", { value: 1 });
    Object.defineProperty(window, "DeviceMotionEvent", {
      value: {
        requestPermission: async () => {
          sessionStorage.setItem("asked", "yes");
          return "granted";
        },
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "保存しないモードへ" }).click();
  expect(await page.evaluate(() => sessionStorage.getItem("asked"))).toBeNull();
  await page.getByRole("button", { name: "振って引く（軽く2回）" }).click();
  const armed = page.getByRole("button", { name: /軽く2回/ });
  await expect(armed).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem("asked"))).toBe("yes");
  const shake = () =>
    page.evaluate(() =>
      window.dispatchEvent(
        Object.assign(new Event("devicemotion"), {
          accelerationIncludingGravity: { x: 19, y: 0, z: 0 },
        })
      )
    );
  await shake();
  await expect(page.getByRole("button", { name: /あと1回/ })).toBeVisible();
  await page.waitForTimeout(180);
  await shake();
  await page.getByRole("button", { name: "おみくじを開く", exact: true }).click({ timeout: 15000 });
  await expect(page.getByRole("button", { name: "次の人へ" })).toBeVisible({ timeout: 16000 });
});

test("結んだ後に閉じても今日の結果を確認できる", async ({ page }) => {
  await page.goto("/");
  const tap = (name: string) => page.getByRole("button", { name, exact: true }).click();
  await tap("おみくじを引く");
  const stick = page.getByTestId("fortune-stick");
  await expect(stick).toBeAttached({ timeout: 10000 });
  await stick.evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished));
  });
  await expect(page.getByRole("status").filter({ hasText: "おみくじが出ました" })).toBeVisible();
  const open = page.getByRole("button", { name: "おみくじを開く", exact: true });
  await expect(open).toBeVisible();
  await page.waitForTimeout(7000);
  await expect(open).toBeVisible();
  await expect(stick).toBeVisible();
  await expect(page.getByRole("button", { name: "持ち帰る", exact: true })).toHaveCount(0);
  await expect(page.getByText("和紙を開いています")).toHaveCount(0);
  await open.click();
  await expect(page.getByText("和紙を開いています")).toBeVisible();
  const choice = page.getByRole("button", { name: /^(結ぶ|持ち帰る)$/ });
  await expect(choice).toHaveCount(2);
  await choice.first().evaluate(async (button) => {
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );
    for (let node: Element | null = button; node; node = node.parentElement) {
      await Promise.allSettled(
        node
          .getAnimations()
          .filter((a) => a.effect?.getTiming().iterations !== Infinity)
          .map((a) => a.finished)
      );
    }
  });
  const [tie, keep] = await choice.evaluateAll((buttons) =>
    buttons.map((el) => {
      const style = getComputedStyle(el.querySelector("[dir]") ?? el.lastElementChild ?? el);
      return [
        style.fontSize,
        style.fontFamily,
        style.fontWeight,
        style.letterSpacing,
        style.lineHeight,
        el.getBoundingClientRect().height,
      ];
    })
  );
  expect(tie[0]).toBe("18px");
  expect(keep).toEqual(tie);
  await tap("結ぶ");
  await expect(page.getByText("願いを結んでいます")).toBeVisible();
  await expect(page.getByRole("heading", { name: "おみくじを結びました" })).toBeVisible();
  await tap("閉じる");
  await expect(page.getByRole("button", { name: "結果をもう一度見る" })).toBeVisible();
});

test("動きを減らす設定でも開封の操作が必要", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "おみくじを引く", exact: true }).click();
  const open = page.getByRole("button", { name: "おみくじを開く", exact: true });
  await expect(open).toBeVisible({ timeout: 10000 });
  await page.waitForTimeout(1200);
  await expect(open).toBeVisible();
  await expect(page.getByRole("button", { name: "持ち帰る", exact: true })).toHaveCount(0);
  await open.press("Enter");
  await expect(page.getByRole("button", { name: "持ち帰る", exact: true })).toBeVisible();
});

test("結果の本文は狭い画面でも読みやすく、操作に到達できる", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "おみくじを引く", exact: true }).click();
  await page.getByRole("button", { name: "おみくじを開く", exact: true }).click();
  const card = page.getByTestId("share-card");
  await expect(card.getByRole("heading", { name: /運勢は/ })).toBeInViewport();
  const body = card.getByTestId("fortune-detail-value").first();
  await expect(body).toBeVisible();
  const typography = await body.evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      size: parseFloat(s.fontSize),
      line: parseFloat(s.lineHeight),
      font: s.fontFamily,
      color: s.color,
    };
  });
  expect(typography.size).toBeGreaterThanOrEqual(17);
  expect(typography.line / typography.size).toBeGreaterThanOrEqual(1.5);
  expect(typography.font).not.toMatch(/Shippori/);
  expect(typography.color).toBe("rgb(41, 34, 28)");
  await expect(card.getByText("結ぶ・持ち帰る、どちらを選んでも履歴は消えません。")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const last = card.getByTestId("fortune-detail-value").last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
  const explanation = card.getByText("結ぶ・持ち帰る、どちらを選んでも履歴は消えません。");
  await explanation.scrollIntoViewIfNeeded();
  await expect(explanation).toBeInViewport();
  // No clipped content within the share target. Only the outer viewport may scroll.
  const clipping = await card.evaluate((el) =>
    [el, ...Array.from(el.querySelectorAll("*"))].some(
      (node) =>
        node.scrollHeight > node.clientHeight + 2 &&
        ["auto", "scroll", "hidden"].includes(getComputedStyle(node).overflowY)
    )
  );
  expect(clipping).toBe(false);
  const share = page.getByRole("button", { name: "シェア", exact: true });
  await page.evaluate(() => {
    Object.defineProperty(navigator, "canShare", { configurable: true, value: () => false });
    const originalClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (this.download === "omikuji.png" && this.href.startsWith("data:image/png;base64,")) {
        const bytes = Uint8Array.from(atob(this.href.split(",")[1]), (c) => c.charCodeAt(0));
        const header = new DataView(bytes.buffer);
        sessionStorage.setItem(
          "share-png",
          JSON.stringify({
            signature: Array.from(bytes.slice(0, 8)),
            width: header.getUint32(16),
            height: header.getUint32(20),
          })
        );
      }
      originalClick.call(this);
    };
  });
  await Promise.all([page.waitForEvent("download"), share.click()]);
  const png = await page.evaluate(() => JSON.parse(sessionStorage.getItem("share-png") ?? "null"));
  expect(png.signature).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  const bounds = await card.boundingBox();
  expect(bounds).not.toBeNull();
  expect(png.height / png.width).toBeCloseTo(bounds!.height / bounds!.width, 1);
  const keep = page.getByRole("button", { name: "持ち帰る", exact: true });
  await keep.click();
  await expect(page.getByRole("button", { name: "結果をもう一度見る" })).toBeVisible();
});

test("短い演出でも手動開封を維持し、保存なしを明示する", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "保存しないモードへ" }).click();
  const short = page.getByRole("button", { name: "演出を短く", exact: true });
  await short.click();
  await expect(page.getByRole("button", { name: "演出を通常に戻す" })).toBeVisible();
  await page.getByRole("button", { name: "おみくじを引く", exact: true }).click();
  const open = page.getByRole("button", { name: "おみくじを開く", exact: true });
  await expect(open).toBeVisible({ timeout: 4500 });
  await page.waitForTimeout(1200);
  await expect(open).toBeVisible();
  await expect(page.getByRole("button", { name: "次の人へ", exact: true })).toHaveCount(0);
  await open.click();
  await expect(page.getByText("この結果は履歴に残りません。")).toBeVisible();
  await page.getByRole("button", { name: "次の人へ", exact: true }).click();
  await expect(page.getByRole("button", { name: "演出を通常に戻す" })).toBeVisible();
});

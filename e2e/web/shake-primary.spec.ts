import { test, expect } from "@playwright/test";

for (const permission of ["granted", "denied"] as const) {
  test(`振る主導線と ${permission} 時の代替操作`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((answer) => {
      Object.defineProperty(navigator, "maxTouchPoints", { value: 1 });
      Object.defineProperty(window, "DeviceMotionEvent", {
        value: {
          requestPermission: async () => {
            sessionStorage.setItem(
              "permissionCalls",
              String(Number(sessionStorage.getItem("permissionCalls") || 0) + 1)
            );
            return answer;
          },
        },
      });
    }, permission);
    await page.goto("/");
    const shake = page.getByRole("button", { name: "振って引く（軽く2回）", exact: true });
    const tap = page.getByRole("button", { name: "タップして引く", exact: true });
    await expect(shake).toBeInViewport({ ratio: 1 });
    await expect(tap).toBeInViewport({ ratio: 1 });
    const shakeBox = await shake.boundingBox();
    const tapBox = await tap.boundingBox();
    expect(shakeBox!.y).toBeLessThan(tapBox!.y);
    expect(shakeBox!.height).toBeGreaterThan(tapBox!.height);
    expect(tapBox!.height).toBeGreaterThanOrEqual(48);
    expect(await page.evaluate(() => sessionStorage.getItem("permissionCalls"))).toBeNull();
    await shake.click();
    if (permission === "denied") {
      await expect(page.getByText(/動きの許可や検出ができません/)).toBeVisible();
      await expect(tap).toBeInViewport({ ratio: 1 });
      expect((await tap.boundingBox())!.y).toBeLessThan(
        (await page.getByRole("button", { name: "振って引く（再試行）" }).boundingBox())!.y
      );
    } else {
      await expect(page.getByRole("button", { name: /軽く2回振ってください/ })).toBeVisible();
      const motion = (force: number) =>
        page.evaluate(
          (x) =>
            window.dispatchEvent(
              Object.assign(new Event("devicemotion"), {
                accelerationIncludingGravity: { x, y: 0, z: 0 },
              })
            ),
          force
        );
      await motion(19);
      await expect(page.getByText(/1 \/ 2/)).toBeVisible();
      await page.waitForTimeout(150);
      await motion(19);
      await expect(page.getByText(/1 \/ 2/)).toBeVisible();
      await page.getByRole("button", { name: "あと1回・中止", exact: true }).click();
      await motion(9.8);
      await motion(19);
      await expect(shake).toBeVisible();
      await expect(page.getByRole("button", { name: "おみくじを開く" })).toHaveCount(0);
    }
    expect(await page.evaluate(() => sessionStorage.getItem("permissionCalls"))).toBe("1");
    await tap.click();
    await page.getByRole("button", { name: "おみくじを開く", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "おみくじ結果" })).toBeVisible();
    expect(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem("omikuji_history_v2") || "[]").length
      )
    ).toBe(1);
  });
}

test("センサー非対応では最初からタップ主導線", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "DeviceMotionEvent", { value: undefined })
  );
  await page.goto("/");
  await expect(page.getByRole("button", { name: "タップして引く", exact: true })).toBeInViewport();
  await expect(page.getByRole("button", { name: /振って引く/ })).toHaveCount(0);
});

test("短い画面のテーマ選択でも振る・タップが同時に見える", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "maxTouchPoints", { value: 1 });
    Object.defineProperty(window, "DeviceMotionEvent", {
      value: { requestPermission: async () => "granted" },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /保存しないモードへ/ }).click();
  await page.getByRole("radio", { name: "七福神巡り", exact: true }).click();
  for (const name of ["振って引く（軽く2回）", "タップして引く"]) {
    await expect(page.getByRole("button", { name, exact: true })).toBeInViewport({ ratio: 1 });
  }
});

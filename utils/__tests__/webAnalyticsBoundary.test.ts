import type * as Analytics from "../webAnalytics";

describe("analytics consent boundary (synthetic browser, no network)", () => {
  let analytics: typeof Analytics;
  let page: {
    hostname: string;
    protocol: string;
    pathname: string;
    origin: string;
    search: string;
    reload: jest.Mock;
  };
  let browser: { location: typeof page; dataLayer?: unknown[] };
  let append: jest.Mock;
  let oldWindow: PropertyDescriptor | undefined;
  let oldDocument: PropertyDescriptor | undefined;
  const env = { ...process.env };
  function setup(platform = "web", hostname = "digital-omikuji.vercel.app", enabled = "true") {
    process.env.EXPO_PUBLIC_GTM_ID = "GTM-TEST123";
    process.env.EXPO_PUBLIC_GA4_ID = "G-TEST123";
    process.env.EXPO_PUBLIC_ANALYTICS_ENABLED = enabled;
    page = {
      hostname,
      protocol: "https:",
      pathname: "/",
      origin: `https://${hostname}`,
      search: "?utm_source=x&email=private",
      reload: jest.fn(),
    };
    browser = { location: page };
    append = jest.fn();
    Object.defineProperty(globalThis, "window", { configurable: true, value: browser });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        referrer: "",
        cookie: "_ga=identifier",
        createElement: jest.fn(() => ({})),
        head: { appendChild: append },
      },
    });
    jest.isolateModules(() => {
      jest.doMock("react-native", () => ({ Platform: { OS: platform } }));
      analytics = require("../webAnalytics") as typeof Analytics;
    });
  }
  beforeEach(() => {
    oldWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
    oldDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
  });
  afterEach(() => {
    if (oldWindow) Object.defineProperty(globalThis, "window", oldWindow);
    else Reflect.deleteProperty(globalThis, "window");
    if (oldDocument) Object.defineProperty(globalThis, "document", oldDocument);
    else Reflect.deleteProperty(globalThis, "document");
    process.env = { ...env };
    jest.dontMock("react-native");
  });
  it("no script/dataLayer before consent; capture only safe landing enum; dedup page and draw", () => {
    setup();
    analytics.trackAnalyticsPage("/");
    analytics.trackDrawStart("tap", "classic", "daily");
    expect(append).not.toHaveBeenCalled();
    expect(browser.dataLayer).toBeUndefined();
    page.pathname = "/settings";
    page.search = "";
    expect(analytics.setAnalyticsConsent(true)).toBe(true);
    expect(append).toHaveBeenCalledTimes(1);
    analytics.trackAnalyticsPage("/settings");
    analytics.trackDrawStart("tap", "classic", "daily");
    analytics.trackDrawStart("shake", "random", "theme");
    expect(browser.dataLayer).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          event: "omikuji_page_view",
          page_path: "/settings",
          source_group: "x",
        }),
        expect.objectContaining({
          event: "omikuji_draw_start",
          draw_order: "first",
          draw_method: "tap",
        }),
        expect.objectContaining({
          event: "omikuji_draw_start",
          draw_order: "repeat",
          draw_method: "shake",
        }),
      ])
    );
    expect(
      browser.dataLayer?.filter((v) => (v as { event?: string }).event === "omikuji_page_view")
    ).toHaveLength(1);
    expect(JSON.stringify(browser.dataLayer)).not.toContain("private");
    const count = browser.dataLayer?.length;
    analytics.setAnalyticsConsent(false);
    analytics.trackAnalytics({ event: "omikuji_open" });
    expect(browser.dataLayer).toHaveLength(count ?? 0);
    expect(page.reload).toHaveBeenCalledTimes(1);
    expect(analytics.hasAnalyticsConsent()).toBe(false);
  });
  it.each([
    ["web", "preview.vercel.app", "true"],
    ["ios", "digital-omikuji.vercel.app", "true"],
    ["web", "digital-omikuji.vercel.app", "false"],
  ])("blocks %s %s enabled=%s", (platform, host, enabled) => {
    setup(platform, host, enabled);
    expect(analytics.setAnalyticsConsent(true)).toBe(false);
    analytics.trackAnalytics({ event: "omikuji_open" });
    expect(append).not.toHaveBeenCalled();
    expect(browser.dataLayer).toBeUndefined();
  });
});

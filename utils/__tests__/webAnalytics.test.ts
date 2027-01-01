import { allowedLocation, isAllowedMeasurementHost, isMeasurementId } from "../webAnalytics";

describe("Web analytics privacy boundary", () => {
  it("keeps only approved X campaigns", () => {
    const link =
      "https://omikuji.the3396.com/?utm_source=x&utm_medium=social&utm_campaign=omikuji2027";
    expect(allowedLocation(link + "&utm_content=jan02&email=secret")).toBe(
      link + "&utm_content=jan02"
    );
    expect(allowedLocation(link + "&utm_content=secret")).toBe(link);
  });
  it("accepts only the two approved HTTPS hosts", () => {
    expect(isAllowedMeasurementHost("https://omikuji.the3396.com/")).toBe(true);
    expect(isAllowedMeasurementHost("https://digital-omikuji.vercel.app/")).toBe(true);
    expect(isAllowedMeasurementHost("https://preview.vercel.app/")).toBe(false);
    expect(isAllowedMeasurementHost("http://omikuji.the3396.com/")).toBe(false);
  });
  it("fails closed on an absent or malformed ID", () => {
    expect(isMeasurementId(undefined)).toBe(false);
    expect(isMeasurementId("GTM-TEST")).toBe(false);
    expect(isMeasurementId("G-TEST123456")).toBe(true);
  });
  it("removes untrusted query strings, fragments and paths but preserves approved share attribution", () => {
    expect(
      allowedLocation(
        "https://omikuji.the3396.com/?utm_source=share&utm_campaign=omikuji2027&utm_content=fukumusubi&email=private#secret"
      )
    ).toBe(
      "https://omikuji.the3396.com/?utm_source=share&utm_campaign=omikuji2027&utm_content=fukumusubi"
    );
    expect(allowedLocation("https://omikuji.the3396.com/unknown/private?utm_source=private")).toBe(
      "https://omikuji.the3396.com/"
    );
  });
});

describe("opt-in tag boundary", () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const previousDocument = Object.getOwnPropertyDescriptor(globalThis, "document");

  function setup(host: string, consent: string | null) {
    let value = consent;
    const append = jest.fn();
    const reload = jest.fn();
    const target = {
      location: { href: host, hostname: new URL(host).hostname, reload },
      localStorage: { getItem: () => value, setItem: (_: string, next: string) => (value = next) },
      dispatchEvent: jest.fn(),
      dataLayer: [] as unknown[],
    };
    Object.defineProperty(globalThis, "window", { configurable: true, value: target });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        referrer: "https://example.com/private?q=secret",
        createElement: () => ({}),
        head: { appendChild: append },
      },
    });
    let analytics!: typeof import("../webAnalytics");
    jest.isolateModules(() => {
      jest.doMock("react-native", () => ({ Platform: { OS: "web" } }));
      analytics = require("../webAnalytics");
    });
    return { analytics, append, target, reload };
  }

  afterEach(() => {
    jest.dontMock("react-native");
    if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow);
    else Reflect.deleteProperty(globalThis, "window");
    if (previousDocument) Object.defineProperty(globalThis, "document", previousDocument);
    else Reflect.deleteProperty(globalThis, "document");
  });

  it.each([null, "denied"])("does not load or send analytics before opt-in (%s)", (consent) => {
    const { analytics, append, target } = setup("https://omikuji.the3396.com/", consent);
    analytics.trackPageView();
    analytics.trackAnalytics("draw_complete");
    expect(append).not.toHaveBeenCalled();
    expect(target.dataLayer).toEqual([]);
  });

  it("never sends on a preview host even with saved consent", () => {
    const { analytics, append } = setup("https://preview.vercel.app/", "granted");
    analytics.trackAnalytics("draw_complete");
    expect(append).not.toHaveBeenCalled();
  });

  it("tracks a router transition even before browser history has updated", () => {
    const { analytics, target } = setup("https://omikuji.the3396.com/?email=secret", "granted");
    analytics.trackPageView("/");
    analytics.trackPageView("/fukumusubi");
    analytics.trackPageView("/fukumusubi");
    const events = target.dataLayer.map((args) => Array.from(args as ArrayLike<unknown>));
    expect(events.slice(3)).toEqual([
      [
        "event",
        "page_view",
        { page_location: "https://omikuji.the3396.com/", page_referrer: "https://example.com" },
      ],
      [
        "event",
        "page_view",
        {
          page_location: "https://omikuji.the3396.com/fukumusubi",
          page_referrer: "https://omikuji.the3396.com/",
        },
      ],
    ]);
  });

  it("initializes once, deduplicates page views, and stops on revocation", () => {
    const { analytics, append, reload, target } = setup(
      "https://omikuji.the3396.com/?private=secret",
      "granted"
    );
    analytics.trackPageView();
    analytics.trackPageView();
    analytics.trackAnalytics("draw_complete");
    expect(append).toHaveBeenCalledTimes(1);
    expect(append.mock.calls[0][0].src).toBe(
      "https://www.googletagmanager.com/gtag/js?id=G-D70QXVJNV0"
    );
    const commands = target.dataLayer.map((args) => Array.from(args as ArrayLike<unknown>));
    expect(commands.map((command) => command[0])).toEqual([
      "set",
      "js",
      "config",
      "event",
      "event",
    ]);
    expect(commands[0][1]).toMatchObject({
      send_page_view: false,
      page_location: "https://omikuji.the3396.com/",
    });
    expect(JSON.stringify(commands)).not.toContain("secret");
    analytics.setAnalyticsChoice("denied");
    analytics.trackAnalytics("fortune_open");
    expect(target.dataLayer).toHaveLength(5);
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

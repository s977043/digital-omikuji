import { Platform } from "react-native";

// Public GA4 measurement ID for the dedicated Hatsufuku Web stream.
const id = "G-D70QXVJNV0";
const consentKey = "hatsufuku.analytics.consent.v1";
export const analyticsConsentChange = "hatsufuku:analytics-consent";
const allowedHosts = new Set(["omikuji.the3396.com", "digital-omikuji.vercel.app"]);
const allowedPaths = new Set([
  "/",
  "/help",
  "/fukumusubi",
  "/settings",
  "/history",
  "/privacy-policy",
]);
export type AnalyticsChoice = "granted" | "denied" | null;
type AnalyticsEvent =
  | "draw_start"
  | "draw_complete"
  | "fortune_open"
  | "fortune_tie"
  | "fortune_keep"
  | "share_success"
  | "share_copy";
type TagWindow = Window & {
  dataLayer?: unknown[];
  [key: `ga-disable-${string}`]: boolean | undefined;
};
let initialized = false;
let lastLocation: string | null = null;

export function isMeasurementId(value: string | undefined): value is string {
  return typeof value === "string" && /^G-[A-Z0-9]{6,16}$/.test(value);
}

export function isAllowedMeasurementHost(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && allowedHosts.has(url.hostname) && url.port === "";
  } catch {
    return false;
  }
}

export function allowedLocation(value: string): string {
  const url = new URL(value);
  const clean = new URL(allowedPaths.has(url.pathname) ? url.pathname : "/", url.origin);
  if (
    url.searchParams.get("utm_source") === "share" &&
    url.searchParams.get("utm_campaign") === "omikuji2027"
  ) {
    clean.searchParams.set("utm_source", "share");
    clean.searchParams.set("utm_campaign", "omikuji2027");
    if (url.searchParams.get("utm_content") === "fukumusubi")
      clean.searchParams.set("utm_content", "fukumusubi");
  }
  if (
    url.searchParams.get("utm_source") === "x" &&
    url.searchParams.get("utm_medium") === "social" &&
    url.searchParams.get("utm_campaign") === "omikuji2027"
  ) {
    clean.searchParams.set("utm_source", "x");
    clean.searchParams.set("utm_medium", "social");
    clean.searchParams.set("utm_campaign", "omikuji2027");
    const content = url.searchParams.get("utm_content");
    if (content === "jan02" || content === "jan03") clean.searchParams.set("utm_content", content);
  }
  return clean.href;
}

export function isMeasurementAvailable(): boolean {
  return (
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    isMeasurementId(id) &&
    typeof window.location?.href === "string" &&
    isAllowedMeasurementHost(window.location.href)
  );
}

export function getAnalyticsChoice(): AnalyticsChoice {
  if (!isMeasurementAvailable()) return null;
  try {
    const value = window.localStorage.getItem(consentKey);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

function tag(..._args: unknown[]) {
  const target = window as unknown as TagWindow;
  target.dataLayer ??= [];
  // Google tag consumes arguments-shaped arrays from dataLayer.
  target.dataLayer.push(arguments);
  void _args;
}

function begin(): boolean {
  if (!isMeasurementAvailable() || !isMeasurementId(id) || getAnalyticsChoice() !== "granted")
    return false;
  if (initialized) return true;
  try {
    (window as unknown as TagWindow)[`ga-disable-${id}`] = false;
    // Set defaults before initialization: the Google tag can configure its destination on js.
    tag("set", {
      send_page_view: false,
      page_location: allowedLocation(window.location.href),
      page_referrer: referrerOrigin(),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    tag("js", new Date());
    tag("config", id, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: window.location.hostname,
      cookie_flags: "SameSite=Lax;Secure",
      page_location: allowedLocation(window.location.href),
      page_referrer: referrerOrigin(),
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.appendChild(script);
    initialized = true;
    return true;
  } catch {
    return false;
  }
}

function referrerOrigin(): string {
  try {
    return document.referrer ? new URL(document.referrer).origin : "";
  } catch {
    return "";
  }
}

export function setAnalyticsChoice(choice: Exclude<AnalyticsChoice, null>): void {
  if (!isMeasurementAvailable() || !isMeasurementId(id)) return;
  try {
    window.localStorage.setItem(consentKey, choice);
    (window as unknown as TagWindow)[`ga-disable-${id}`] = choice === "denied";
    if (choice === "denied" && initialized) {
      // Prevent requests before reloading; tag is never injected on the next load.
      window.location.reload();
      return;
    }
    window.dispatchEvent(new Event(analyticsConsentChange));
  } catch {
    // Fail closed when storage is unavailable.
  }
}

export function trackPageView(pathname?: string): void {
  if (initialized && getAnalyticsChoice() !== "granted" && isMeasurementId(id)) {
    (window as unknown as TagWindow)[`ga-disable-${id}`] = true;
    window.location.reload();
    return;
  }
  if (!begin()) return;
  try {
    // Expo Router can update its route before the browser history URL changes.
    const browserLocation = new URL(window.location.href);
    const routeLocation =
      pathname && allowedPaths.has(pathname) && pathname !== browserLocation.pathname
        ? new URL(pathname, browserLocation.origin).href
        : browserLocation.href;
    const location = allowedLocation(routeLocation);
    if (location === lastLocation) return;
    const referrer = lastLocation ?? referrerOrigin();
    lastLocation = location;
    tag("event", "page_view", { page_location: location, page_referrer: referrer });
  } catch {
    // Analytics must never interrupt the app.
  }
}

export function trackAnalytics(event: AnalyticsEvent): void {
  if (!begin()) return;
  try {
    tag("event", event, { page_location: allowedLocation(window.location.href) });
  } catch {
    // Analytics must never interrupt the app.
  }
}

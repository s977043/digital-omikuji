/** Consent-gated Web-only GTM adapter. Never pass results, IDs, text or sensor data. */
import { Platform } from "react-native";

const ENABLED = process.env.EXPO_PUBLIC_ANALYTICS_ENABLED === "true";
const GTM_ID = process.env.EXPO_PUBLIC_GTM_ID ?? "";
const GA_ID = process.env.EXPO_PUBLIC_GA4_ID ?? "";
const HOSTS = new Set(["digital-omikuji.vercel.app", "omikuji.the3396.com"]);
const PAGES = new Set(["/", "/help", "/privacy-policy", "/fukumusubi", "/history", "/settings"]);
const THEMES = new Set(["classic", "random", "seven", "money", "love", "bond", "courage"]);
export type DrawMethod = "tap" | "shake";
export type AnalyticsEvent =
  | { event: "omikuji_page_view"; page_path: string }
  | {
      event: "omikuji_draw_start";
      draw_method: DrawMethod;
      theme: string;
      draw_mode: "daily" | "theme";
      draw_order: "first" | "repeat";
    }
  | {
      event:
        | "omikuji_draw_ready"
        | "omikuji_open"
        | "omikuji_result_view"
        | "omikuji_result_revisit"
        | "omikuji_next"
        | "omikuji_tie"
        | "omikuji_keep"
        | "omikuji_tree_view";
    }
  | { event: "omikuji_theme_select" | "omikuji_theme_drawn"; theme: string }
  | { event: "omikuji_share_intent"; surface: "result" | "tree" }
  | {
      event: "omikuji_share_action";
      share_method: "image" | "text" | "copy" | "save" | "open_image";
      surface: "result" | "tree";
    };

type AnalyticsWindow = Window & { dataLayer?: unknown[] };
const simpleEvents = new Set([
  "omikuji_draw_ready",
  "omikuji_open",
  "omikuji_result_view",
  "omikuji_result_revisit",
  "omikuji_next",
  "omikuji_tie",
  "omikuji_keep",
  "omikuji_tree_view",
]);
let lastPage: string | undefined;
let loaded = false;
let consent = false;
let observedDraws = 0;

export function availableAnalytics(): boolean {
  return (
    ENABLED &&
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    HOSTS.has(window.location.hostname) &&
    window.location.protocol === "https:" &&
    /^GTM-[A-Z0-9]+$/.test(GTM_ID) &&
    /^G-[A-Z0-9]+$/.test(GA_ID)
  );
}

export function hasAnalyticsConsent(): boolean {
  return availableAnalytics() && consent;
}

/** Reconstruct every payload at the boundary: unknown keys and arbitrary strings cannot escape. */
export function sanitizeEvent(input: AnalyticsEvent): Record<string, string> | null {
  const { event } = input;
  if (simpleEvents.has(event)) return { event };
  switch (input.event) {
    case "omikuji_page_view":
      return PAGES.has(input.page_path) ? { event, page_path: input.page_path } : null;
    case "omikuji_draw_start":
      return THEMES.has(input.theme) &&
        ["tap", "shake"].includes(input.draw_method) &&
        ["daily", "theme"].includes(input.draw_mode) &&
        ["first", "repeat"].includes(input.draw_order)
        ? {
            event,
            draw_method: input.draw_method,
            theme: input.theme,
            draw_mode: input.draw_mode,
            draw_order: input.draw_order,
          }
        : null;
    case "omikuji_theme_select":
    case "omikuji_theme_drawn":
      return THEMES.has(input.theme) ? { event, theme: input.theme } : null;
    case "omikuji_share_intent":
      return ["result", "tree"].includes(input.surface) ? { event, surface: input.surface } : null;
    case "omikuji_share_action":
      return ["image", "text", "copy", "save", "open_image"].includes(input.share_method) &&
        ["result", "tree"].includes(input.surface)
        ? { event, share_method: input.share_method, surface: input.surface }
        : null;
    default:
      return null;
  }
}

/** Avoid arbitrary UTM/referrer strings in analytics payloads. */
export function sourceGroup(search: string, referrer: string): string {
  const known: Record<string, string> = {
    x: "x",
    twitter: "x",
    line: "line",
    facebook: "facebook",
    instagram: "instagram",
    google: "google",
    bing: "bing",
  };
  const source = new URLSearchParams(search).get("utm_source")?.toLowerCase() ?? "";
  if (Object.prototype.hasOwnProperty.call(known, source)) return known[source];
  if (source) return "other_campaign";
  try {
    const host = new URL(referrer).hostname;
    if (["x.com", "t.co", "twitter.com"].includes(host)) return "x";
    if (["l.instagram.com", "instagram.com", "www.instagram.com"].includes(host))
      return "instagram";
    if (["www.facebook.com", "l.facebook.com", "facebook.com"].includes(host)) return "facebook";
    if (["www.google.com", "www.google.co.jp"].includes(host)) return "google";
    return "other_referral";
  } catch {
    return "direct_or_unknown";
  }
}

function startAnalytics(): boolean {
  if (!hasAnalyticsConsent()) return false;
  if (loaded) return true;
  const w = window as AnalyticsWindow;
  try {
    w.dataLayer ??= [];
    // Basic consent mode: no Google tag request or consent ping until explicit opt-in.
    function consentCommand(..._args: unknown[]) {
      w.dataLayer?.push(arguments);
    }
    consentCommand("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.id = "omikuji-gtm";
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    document.head.appendChild(script);
    loaded = true;
    return true;
  } catch {
    return false;
  }
}

let entrySource: string | undefined;
/** Retain only an enumerated source in memory; no network or persistent storage. */
function captureEntrySource() {
  if (availableAnalytics()) entrySource ??= sourceGroup(window.location.search, document.referrer);
}
export function trackDrawStart(method: DrawMethod, theme: string, mode: "daily" | "theme") {
  if (!hasAnalyticsConsent()) return;
  trackAnalytics({
    event: "omikuji_draw_start",
    draw_method: method,
    theme,
    draw_mode: mode,
    draw_order: observedDraws++ === 0 ? "first" : "repeat",
  });
}
export function trackAnalytics(input: AnalyticsEvent): void {
  try {
    const safe = sanitizeEvent(input);
    if (!safe || !startAnalytics()) return;
    captureEntrySource();
    (window as AnalyticsWindow).dataLayer?.push({
      // Clear event-specific keys so GTM cannot accidentally reuse previous values.
      theme: null,
      draw_method: null,
      draw_mode: null,
      draw_order: null,
      page_path: null,
      surface: null,
      share_method: null,
      ...safe,
      source_group: entrySource,
      measurement_schema: "omikuji_v1",
      page_location: `${window.location.origin}${PAGES.has(window.location.pathname) ? window.location.pathname : "/"}`,
      page_referrer: "",
    });
  } catch {
    /* Analytics must never interrupt the ritual. */
  }
}

export function trackAnalyticsPage(path: string): void {
  captureEntrySource();
  if (!hasAnalyticsConsent() || path === lastPage || !PAGES.has(path)) return;
  lastPage = path;
  trackAnalytics({ event: "omikuji_page_view", page_path: path });
  if (path === "/fukumusubi") trackAnalytics({ event: "omikuji_tree_view" });
}

export function setAnalyticsConsent(enabled: boolean): boolean {
  if (!availableAnalytics()) return false;
  // Deliberately document-lifetime only: a reload/new tab never inherits adult consent.
  if (consent === enabled) return true;
  consent = enabled;
  if (enabled) {
    lastPage = undefined;
    trackAnalyticsPage(window.location.pathname);
    return true;
  }
  try {
    // Fail closed in application code before attempting vendor cleanup.
    Object.defineProperty(window, `ga-disable-${GA_ID}`, { value: true, configurable: true });
    for (const entry of document.cookie.split(";")) {
      const name = entry.split("=")[0].trim();
      if (/^_ga(?:_[A-Za-z0-9]+)?$/.test(name))
        document.cookie = `${name}=; Max-Age=0; Path=/; Secure; SameSite=Lax`;
    }
  } catch {
    /* No application event may fire after consent is cleared. */
  } finally {
    // Reload to remove the loaded vendor code even if cleanup failed.
    window.location.reload();
  }
  return true;
}

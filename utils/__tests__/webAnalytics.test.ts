import { sanitizeEvent, sourceGroup } from "../webAnalytics";
import type { AnalyticsEvent } from "../webAnalytics";

describe("measurement privacy contract", () => {
  it("reconstructs allowlisted payloads, dropping private attributes", () => {
    const value = {
      event: "omikuji_draw_start",
      draw_method: "shake",
      theme: "seven",
      draw_order: "first",
      draw_mode: "theme",
      fortune: "大吉",
      user_id: "private",
      sensor: [1, 2, 3],
    } as AnalyticsEvent;
    expect(sanitizeEvent(value)).toEqual({
      event: "omikuji_draw_start",
      draw_method: "shake",
      theme: "seven",
      draw_order: "first",
      draw_mode: "theme",
    });
  });
  it("rejects unknown events, routes and values", () => {
    expect(sanitizeEvent({ event: "unknown" } as unknown as AnalyticsEvent)).toBeNull();
    expect(sanitizeEvent({ event: "omikuji_page_view", page_path: "/?email=secret" })).toBeNull();
    expect(sanitizeEvent({ event: "omikuji_theme_select", theme: "secret" })).toBeNull();
    expect(
      sanitizeEvent({
        event: "omikuji_share_action",
        share_method: "secret",
      } as unknown as AnalyticsEvent)
    ).toBeNull();
  });
  it("only assigns fixed source groups and never passes arbitrary campaign text", () => {
    expect(sourceGroup("?utm_source=X&utm_campaign=private", "")).toBe("x");
    expect(sourceGroup("?utm_source=secret@example.com", "")).toBe("other_campaign");
    expect(sourceGroup("?utm_source=constructor", "")).toBe("other_campaign");
    expect(sourceGroup("", "https://l.facebook.com/?private=1")).toBe("facebook");
    expect(sourceGroup("", "https://private.example/path?secret=1")).toBe("other_referral");
    expect(sourceGroup("", "")).toBe("direct_or_unknown");
  });
});

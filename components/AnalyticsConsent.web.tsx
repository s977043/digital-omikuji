import { useEffect, useState } from "react";
import { usePathname } from "expo-router";
import {
  AnalyticsChoice,
  analyticsConsentChange,
  getAnalyticsChoice,
  isMeasurementAvailable,
  setAnalyticsChoice,
  trackPageView,
} from "../utils/webAnalytics";

export default function AnalyticsConsent() {
  const pathname = usePathname();
  const [available, setAvailable] = useState(false);
  const [choice, setChoice] = useState<AnalyticsChoice>(null);

  useEffect(() => {
    function refresh() {
      setAvailable(isMeasurementAvailable());
      setChoice(getAnalyticsChoice());
      trackPageView(pathname);
    }
    refresh();
    window.addEventListener(analyticsConsentChange, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(analyticsConsentChange, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [pathname]);

  if (!available || choice !== null || pathname !== "/") return null;
  return (
    <aside
      aria-label="任意のアクセス解析 / Optional analytics"
      style={{
        position: "fixed",
        bottom: "max(8px, env(safe-area-inset-bottom))",
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(94vw, 420px)",
        zIndex: 50,
        background: "#fff8e9",
        color: "#552c26",
        border: "1px solid #a57444",
        borderRadius: 12,
        padding: 12,
        boxSizing: "border-box",
        fontSize: 13,
        boxShadow: "0 3px 14px #0003",
      }}
    >
      <p style={{ margin: "0 0 8px", lineHeight: 1.5 }}>
        利用状況の改善にアクセス解析（Google Analytics）を利用できます。任意設定です。
        <a href="/privacy-policy">詳細</a>
      </p>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          style={{
            flex: 1,
            padding: 8,
            background: "#f5e6cf",
            color: "#552c26",
            border: "1px solid #a57444",
            borderRadius: 6,
          }}
          onClick={() => setAnalyticsChoice("denied")}
        >
          拒否 / Decline
        </button>
        <button
          style={{
            flex: 1,
            padding: 8,
            background: "#873724",
            color: "#fff8e9",
            border: "1px solid #873724",
            borderRadius: 6,
          }}
          onClick={() => setAnalyticsChoice("granted")}
        >
          許可 / Allow
        </button>
      </div>
    </aside>
  );
}

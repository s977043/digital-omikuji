import React from "react";
import { WEB_REVEAL_TIMING } from "../../constants/ritualTiming";

export function RevealStickStage({
  reducedMotion = false,
  phase = "rising",
  onOpen,
}: {
  reducedMotion?: boolean;
  phase?: "rising" | "ready" | "opening";
  onOpen?: () => void;
}) {
  const { pause, rise, unfold } = WEB_REVEAL_TIMING;
  const opening = phase === "opening";
  const ready = phase === "ready";
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        placeItems: "center",
        alignContent: "center",
        gap: 8,
        padding: "12px 12px max(12px, env(safe-area-inset-bottom))",
        boxSizing: "border-box",
        overflowY: "auto",
        background: "radial-gradient(ellipse at 45% 35%,#74523c,#35261d 62%,#201c18)",
      }}
    >
      <style>{`
 @media (prefers-reduced-motion:no-preference){
 .hatsu-rise {animation:hatsuRise ${rise}ms ${pause}ms cubic-bezier(.38,.04,.22,1) both}
 .hatsu-glow {animation:hatsuGlow 1300ms ${pause + rise - 300}ms ease-out both}
 .hatsu-vessel.opening {animation:restVessel 700ms ease-in-out both}
 .hatsu-fold {animation:openPaper ${unfold}ms cubic-bezier(.2,.65,.25,1) both}
 }
 @keyframes hatsuRise {from{transform:translateY(182px)}to{transform:translateY(0)}}
 @keyframes hatsuGlow {from{opacity:0}to{opacity:.44}}
 @keyframes restVessel {from{opacity:1}to{opacity:0;transform:translateY(14px)}}
 @keyframes openPaper {0%{opacity:0;transform:translateY(-26px) scaleX(.16) scaleY(.65) rotate(-2deg)}15%{opacity:1}68%{opacity:1;transform:translateY(0) scaleX(.94) scaleY(1) rotate(1deg)}100%{opacity:1;transform:none}}
 .hatsu-fold{position:absolute;top:50%;left:50%;translate:-50% -50%;width:min(75%,286px);height:55%;max-height:360px;min-height:150px;opacity:0;background:repeating-linear-gradient(0deg,transparent 0 3px,rgba(94,57,29,.025) 3px 4px),linear-gradient(97deg,#e5d6b8,#fff6df 33%,#e5d5b4 50%,#fff8e7 52%,#eddfc5);border:1px solid #c9ad7e;box-shadow:0 18px 25px #120c0a78;display:grid;place-items:center;color:#6f2a20;font-family:ShipporiMincho_700Bold,serif;text-align:center;letter-spacing:.18em}
 .hatsu-open-button{display:block;min-height:54px;width:min(100%,270px);padding:11px 22px;border-radius:7px;border:2px solid #d7b984;background:#9c392d;color:#fff4df;font:700 19px ShipporiMincho_700Bold,serif;letter-spacing:.07em;cursor:pointer;box-shadow:0 4px 0 #462616}
 .hatsu-open-button:focus-visible{outline:3px solid #fff0bc;outline-offset:4px}
 .hatsu-open-button:active{transform:translateY(2px);box-shadow:0 2px 0 #462616}
 .hatsu-fold::after{content:"";position:absolute;inset:9px;border:1px solid #a66d53;pointer-events:none}
 @media(prefers-reduced-motion:reduce){.hatsu-fold{display:none}}
 `}</style>
      <svg
        className={reducedMotion ? "" : opening ? "hatsu-vessel opening" : "hatsu-vessel"}
        role="img"
        aria-label="筒からおみくじが出てきます"
        viewBox="0 0 360 490"
        style={{ width: "min(96%,420px)", height: "min(58dvh,400px)" }}
      >
        <defs>
          <linearGradient id="lacquer">
            <stop stopColor="#49221b" />
            <stop offset=".24" stopColor="#a35435" />
            <stop offset=".64" stopColor="#793820" />
            <stop offset="1" stopColor="#412419" />
          </linearGradient>
          <linearGradient id="gilt">
            <stop stopColor="#af6529" />
            <stop offset=".36" stopColor="#fff0b1" />
            <stop offset=".8" stopColor="#e8a33e" />
            <stop offset="1" stopColor="#975021" />
          </linearGradient>
          <radialGradient id="dawn">
            <stop stopColor="#f2d7aa" stopOpacity=".44" />
            <stop offset="1" stopColor="#f0c999" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className={reducedMotion ? "" : "hatsu-glow"}>
          <circle cx="180" cy="143" r="138" fill="url(#dawn)" />
          <circle cx="180" cy="143" r="102" fill="none" stroke="#ffe49b" strokeOpacity=".16" />
          {Array.from({ length: 24 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${15 * i} 180 143)`}
              d={i % 2 ? "M180 46v11" : "M180 36v25"}
              stroke="#ffe395"
              opacity=".12"
            />
          ))}
        </g>
        <ellipse
          cx="180"
          cy="235"
          rx="92"
          ry="19"
          fill="#401620"
          stroke="url(#gilt)"
          strokeWidth="7"
        />
        <g className={reducedMotion ? "" : "hatsu-rise"} data-testid="fortune-stick">
          <rect x="147" y="59" width="66" height="203" rx="7" fill="#deb16b" />
          <rect x="147" y="55" width="62" height="203" rx="6" fill="#fff2ce" />
          <rect x="153" y="62" width="50" height="187" rx="3" fill="none" stroke="#ba4520" />
          {["御", "神", "籤"].map((v, i) => (
            <text
              key={v}
              x="178"
              y={104 + i * 42}
              textAnchor="middle"
              fill="#992116"
              fontFamily="ShipporiMincho_700Bold,serif"
              fontSize="30"
            >
              {v}
            </text>
          ))}
        </g>
        <path d="M85 234Q180 262 275 234L275 444Q180 476 85 444Z" fill="url(#lacquer)" />
        {[234, 251, 410, 434].map((y, i) => (
          <path
            key={y}
            transform={`translate(0 ${y})`}
            d="M85 0Q180 32 275 0"
            stroke="url(#gilt)"
            strokeWidth={i === 1 ? 3 : 10}
            fill="none"
          />
        ))}
        <circle cx="180" cy="344" r="51" stroke="url(#gilt)" strokeWidth="2" fill="none" />
        <circle cx="180" cy="344" r="45" fill="url(#gilt)" />
        <text
          x="180"
          y="363"
          fontFamily="ShipporiMincho_700Bold,serif"
          textAnchor="middle"
          fontSize="54"
          fill="#981d19"
        >
          福
        </text>
      </svg>
      {opening && !reducedMotion && (
        <div className="hatsu-fold" aria-hidden="true">
          <span style={{ fontSize: 26 }}>{"御\u3000神\u3000籤"}</span>
        </div>
      )}
      <div
        role="status"
        aria-live="polite"
        style={{
          fontSize: 18,
          color: "#fff4dc",
          fontFamily: "ShipporiMincho_700Bold,serif",
          textAlign: "center",
          minHeight: 28,
        }}
      >
        {opening ? "和紙を開いています" : ready ? "おみくじが出ました" : "おみくじが出てきます"}
      </div>
      <div style={{ minHeight: 60, display: "grid", placeItems: "center", width: "100%" }}>
        {ready && (
          <button type="button" className="hatsu-open-button" onClick={onOpen}>
            おみくじを開く
          </button>
        )}
      </div>
    </div>
  );
}

import React, { useState } from "react";

export function RevealStickStage({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        placeItems: "center",
        alignContent: "center",
        gap: 8,
        padding: "12px",
        background: "radial-gradient(ellipse at center,#733823e8,#1f0e20f5)",
      }}
    >
      <style>{`
 @media (prefers-reduced-motion:no-preference){
 .hatsu-rise {animation:hatsuRise 2050ms 250ms cubic-bezier(.38,.04,.22,1) both}
 .hatsu-glow {animation:hatsuGlow 900ms 1650ms ease-out both}
 }
 @keyframes hatsuRise {from{transform:translateY(182px)}to{transform:translateY(0)}}
 @keyframes hatsuGlow {from{opacity:0}to{opacity:1}}
 `}</style>
      <svg
        role="img"
        aria-label="筒からおみくじが出てきます"
        viewBox="0 0 360 490"
        style={{ width: "min(96%,420px)", height: "min(69vh,480px)" }}
      >
        <defs>
          <linearGradient id="lacquer">
            <stop stopColor="#660f15" />
            <stop offset=".24" stopColor="#df4223" />
            <stop offset=".64" stopColor="#ad1917" />
            <stop offset="1" stopColor="#5b0911" />
          </linearGradient>
          <linearGradient id="gilt">
            <stop stopColor="#af6529" />
            <stop offset=".36" stopColor="#fff0b1" />
            <stop offset=".8" stopColor="#e8a33e" />
            <stop offset="1" stopColor="#975021" />
          </linearGradient>
          <radialGradient id="dawn">
            <stop stopColor="#ffdf84" stopOpacity=".91" />
            <stop offset="1" stopColor="#fda842" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className={reducedMotion ? "" : "hatsu-glow"}>
          <circle cx="180" cy="143" r="138" fill="url(#dawn)" />
          <circle cx="180" cy="143" r="102" fill="none" stroke="#ffe49b" strokeOpacity=".46" />
          {Array.from({ length: 24 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${15 * i} 180 143)`}
              d={i % 2 ? "M180 46v11" : "M180 36v25"}
              stroke="#ffe395"
              opacity=".65"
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
        <g
          className={reducedMotion ? "" : "hatsu-rise"}
          data-testid="fortune-stick"
          onAnimationEnd={() => setRevealed(true)}
        >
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
        {revealed || reducedMotion ? "今年の一枚が出ました" : "おみくじが出てきます"}
      </div>
    </div>
  );
}

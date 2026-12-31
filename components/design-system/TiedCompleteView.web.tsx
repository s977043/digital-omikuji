import React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "./Button";

const scene = `
.musubi {display:flex;flex:1;align-items:center;justify-content:center;flex-direction:column;text-align:center;color:#fff9ea;background:radial-gradient(ellipse at 50% 38%, #773b3ccf, #210e20ed 68%);overflow:auto;padding:12px;font-family:ShipporiMincho_400Regular,serif}
.musubi svg {width:min(100%,460px);height:min(46vh,330px);flex-shrink:0}
.musubi h2 {font-size:clamp(19px,5vw,25px);margin:0;letter-spacing:.06em}
.musubi p {color:#ffdeae;line-height:1.9;margin:14px 0 22px}
.musubi .slip {transform-origin:200px 117px;opacity:0}
.musubi .knot {transform-origin:200px 117px}
.musubi .spark {opacity:0}
@media (prefers-reduced-motion:no-preference) {
.musubi.live .slip {animation:foldWish 1.15s ease-in-out both}
.musubi.live .knot {animation:tieWish 1.15s .76s ease-out both,windWish 3s 1.91s ease-in-out}
.musubi.live .spark {animation:liftWish 2.6s ease-out both}
.musubi.live h2,.musubi.live p {animation:readWish .95s 1.15s ease-out both}
}
@keyframes foldWish {0%{opacity:0;transform:translateY(58px)}25%{opacity:1;transform:translateY(8px)}65%{opacity:1;transform:scaleX(.36) rotate(-8deg)}100%{opacity:0;transform:scale(.29,.2) rotate(-24deg)}}
@keyframes tieWish {0%{opacity:0;transform:scale(.16,.38) rotate(32deg)}50%{opacity:1;transform:scale(1.06,.9) rotate(-5deg)}100%{transform:scale(1)}}
@keyframes windWish {0%,100%{transform:rotate(0)}25%{transform:rotate(6deg)}58%{transform:rotate(-4deg)}82%{transform:rotate(2deg)}}
@keyframes liftWish {0%{opacity:0;transform:translateY(32px)}35%{opacity:1}100%{opacity:0;transform:translate(21px,-75px)}}
@keyframes readWish {from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
`;

export function TiedCompleteView({
  onClose,
  onNext,
  reducedMotion,
}: {
  onClose: () => void;
  onNext?: () => void;
  reducedMotion?: boolean;
}) {
  const { t, i18n } = useTranslation();
  return (
    <div className={reducedMotion ? "musubi" : "musubi live"}>
      <style>{scene}</style>
      <svg viewBox="0 0 400 270" aria-hidden="true">
        <defs>
          <radialGradient id="wishLight">
            <stop stopColor="#ffd58b" stopOpacity=".65" />
            <stop offset="1" stopColor="#fba149" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="washi" x2="1" y2="1">
            <stop stopColor="#fff" />
            <stop offset=".56" stopColor="#fff4d8" />
            <stop offset="1" stopColor="#cf9d75" />
          </linearGradient>
          <pattern id="straw" width="10" height="10" patternUnits="userSpaceOnUse">
            <rect width="10" height="10" fill="#b87b45" />
            <path d="M-2 0L4 10M8 0L14 10" stroke="#ffda8f" strokeWidth="3" />
          </pattern>
        </defs>
        <circle cx="200" cy="119" r="118" fill="url(#wishLight)" />
        <circle cx="200" cy="119" r="86" stroke="#ffdc95" strokeOpacity=".34" fill="none" />
        <path d="M0 81Q200 153 400 81" stroke="url(#straw)" strokeWidth="9" fill="none" />
        {[56, 344].map((x) => (
          <path
            key={x}
            transform={`translate(${x} 99)`}
            fill="#efdcb7"
            d="M-6 0h13v16H0v16h-8v16h-10V24h8v-14h4Z"
          />
        ))}
        <g className="slip">
          <rect x="163" y="29" width="74" height="178" fill="url(#washi)" />
          <rect x="169" y="35" width="62" height="166" fill="none" stroke="#b64333" />
          {["御", "神", "籤"].map((c, i) => (
            <text key={c} x="200" y={85 + 39 * i} textAnchor="middle" fontSize="25" fill="#902e24">
              {c}
            </text>
          ))}
        </g>
        <g className="knot" fill="url(#washi)">
          <path d="M193 119L126 91L97 105L118 122L170 144L204 132Z" />
          <path d="M119 122L153 119L180 137L168 144Z" fill="#d1a581" />
          <path d="M199 119L258 83L301 96L281 116L223 141Z" />
          <path d="M229 118L283 105L258 126L221 141Z" fill="#d3b08f" />
          <path d="M191 126L221 131L177 219L171 192L149 190Z" />
          <path d="M197 129L221 122L258 190L235 187L228 209Z" />
          <path d="M172 108L208 90L234 119L217 146L183 143Z" fill="#d1a581" />
          <path d="M172 108L194 97L217 146L184 140Z" />
          <path d="M204 91L226 104L188 144L178 124Z" />
          <path d="M157 183L179 194M228 186L248 178" stroke="#bb4639" strokeWidth="3" />
        </g>
        {Array.from({ length: 19 }, (_, i) => (
          <circle
            className="spark"
            key={i}
            cx={65 + ((i * 71) % 262)}
            cy={89 + ((i * 53) % 150)}
            r={1 + (i % 3)}
            fill="#ffdb88"
            style={{ animationDelay: `${1.05 + (i % 7) * 0.16}s` }}
          />
        ))}
      </svg>
      <h2>{t("fortune.tiedTitle")}</h2>
      <p>
        {i18n.language.startsWith("ja")
          ? "結んだ願いが、春風にのって届きますように。"
          : t("fortune.tiedMessage")}
      </p>
      {onNext && (
        <div style={{ width: "100%", maxWidth: 340, display: "grid", gap: 6, marginBottom: 10 }}>
          <Button
            label="別のおみくじを引く"
            onPress={onNext}
            variant="primaryRitual"
            style={{ minHeight: 48 }}
            textStyle={{ fontSize: 17 }}
          />
          <span style={{ color: "#fff4dc", fontSize: 13 }}>保存なし・今日の結果はそのまま</span>
        </div>
      )}
      <Button
        label={t("common.close")}
        onPress={onClose}
        variant="secondaryQuiet"
        style={{ minWidth: 180 }}
      />
    </div>
  );
}

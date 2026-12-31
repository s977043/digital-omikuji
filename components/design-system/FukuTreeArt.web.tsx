import React from "react";
import { Image } from "react-native";
import { treeDecorations, treeScale } from "./fukuTreeArt";

const assets = {
  tree: require("../../assets/fukumusubi/tree.webp"),
  knot: require("../../assets/fukumusubi/knot.webp"),
  flower: require("../../assets/fukumusubi/blossom.webp"),
};

const style = `
.fuku-art {position:relative; aspect-ratio:1; width:min(100%,370px,43dvh); margin:0 auto; flex-shrink:0; background:radial-gradient(ellipse at 50% 45%,#fae8bd,#e7c999 76%,#dfc28d); border:1px solid #c9a36a; border-radius:50% 50% 14px 14px; overflow:hidden; box-shadow:inset 0 0 36px #a0753933}
.fuku-art-world {position:absolute;inset:3%; transform-origin:50% 98%}
.fuku-art img {display:block;position:absolute;object-fit:contain;pointer-events:none;user-select:none}
.fuku-art .fuku-decoration {position:absolute;transform:translate(-50%,-41%) rotate(var(--angle)); transform-origin:50% 41%}
.fuku-live .fuku-new {animation:fukuTie 1.85s cubic-bezier(.19,.75,.23,1) both; filter:drop-shadow(0 0 5px #fff3bd)}
@keyframes fukuTie {0%{opacity:0;transform:translate(-50%,90%) rotate(-32deg) scale(1.9,.6)}24%{opacity:1;transform:translate(-50%,45%) rotate(14deg) scale(1.4,.83)}49%{transform:translate(-50%,-50%) rotate(-10deg) scale(.72,1.2)}72%{transform:translate(-50%,-41%) rotate(var(--angle)) scale(1.08)}100%{opacity:1;transform:translate(-50%,-41%) rotate(var(--angle)) scale(1)}}
@media (max-height:620px){.fuku-gallery .fuku-art{width:min(100%,370px,36dvh)}.fuku-complete .fuku-art{width:min(100%,370px,38dvh)}}
@media (prefers-reduced-motion:reduce){.fuku-live .fuku-new{animation:none}}
`;

export function FukuTreeArt({
  count,
  animateNew = false,
  reducedMotion = false,
  artRef,
}: {
  count: number;
  animateNew?: boolean;
  reducedMotion?: boolean;
  artRef?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={artRef}
      className={reducedMotion ? "fuku-art" : "fuku-art fuku-live"}
      role="img"
      aria-label={`福結びの木、結び目 合計${count}枚`}
      data-testid="fuku-tree-art"
    >
      <style>{style}</style>
      <div
        className="fuku-art-world"
        style={{ transform: `scale(${treeScale(count)})` }}
        aria-hidden="true"
      >
        <div data-testid="fuku-tree-base" style={{ position: "absolute", inset: 0 }}>
          <Image
            source={assets.tree}
            resizeMode="contain"
            style={{ width: "100%", height: "100%" }}
          />
        </div>
        {treeDecorations(count, animateNew).map((d, i) => (
          <div
            key={`${d.kind}-${i}`}
            data-testid={d.kind === "knot" ? "fuku-knot" : "fuku-blossom"}
            className={`fuku-decoration${d.fresh ? " fuku-new" : ""}`}
            style={
              {
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: `${d.size}%`,
                height: `${d.size}%`,
                "--angle": `${d.angle}deg`,
              } as React.CSSProperties
            }
          >
            <Image
              source={assets[d.kind]}
              resizeMode="contain"
              style={{ width: "100%", height: "100%" }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

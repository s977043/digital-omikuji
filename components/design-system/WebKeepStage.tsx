import React from "react";

export function WebKeepStage({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div
      className={reducedMotion ? "keep-scene" : "keep-scene keep-motion"}
      role="status"
      aria-live="polite"
    >
      <style>{`
.keep-scene {position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;background:radial-gradient(ellipse at 50% 36%,#73513a,#34271d 72%,#211b15);color:#fff4db;font-family:ShipporiMincho_700Bold,serif;text-align:center;padding:20px;overflow:hidden}
.keep-art {position:relative;width:min(72vw,246px);height:240px}
.keep-envelope {position:absolute;bottom:8px;left:0;right:0;height:140px;border-radius:3px;background:linear-gradient(135deg,#d9bd90,#f2e4bf);border:1px solid #c59e72;box-shadow:0 14px 24px #1c140f60}
.keep-paper {position:absolute;left:25%;width:50%;height:146px;top:6px;background:repeating-linear-gradient(0deg,transparent 0 3px,#834d2910 3px 4px),linear-gradient(105deg,#f9efd7,#e9d9ae);border:1px solid #bba47b;color:#973d2b;display:grid;place-items:center;letter-spacing:.18em;box-shadow:0 3px 9px #1c140f35;opacity:0}
.keep-front {position:absolute;left:0;right:0;bottom:8px;height:140px;background:linear-gradient(152deg,transparent 49%,#bb915f 49.5%,#e1c69e 50%),linear-gradient(208deg,transparent 49%,#bb915f 49.5%,#f0ddb4 50%);border:1px solid #b9946b;border-radius:3px;display:grid;place-items:center}
.keep-flap {position:absolute;left:0;right:0;bottom:78px;height:72px;background:linear-gradient(125deg,#e9d5ad,#f6e7c6);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top;transform:rotateX(0)}
.keep-seal {width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:#9d342b;box-shadow:0 2px 4px #55261e50,inset 0 0 0 1px #d7946b;color:#fff1da;font-size:23px;position:absolute;top:50%;left:50%;translate:-50% -50%}
.keep-copy {font-size:20px;letter-spacing:.08em;min-height:58px}
.keep-done {display:block;margin-top:8px;font-size:14px;color:#e6d1aa}
@media(prefers-reduced-motion:no-preference){
.keep-motion .keep-paper {animation:keepFold 1720ms cubic-bezier(.38,.04,.27,1) both}
.keep-motion .keep-flap {animation:keepClose 700ms 1380ms ease-in-out both}
.keep-motion .keep-seal {animation:keepSeal 450ms 2050ms ease-out both}
.keep-motion .keep-done {animation:keepText 340ms 2300ms ease-out both}
}
@keyframes keepFold {0%{opacity:1;transform:translateY(-15px)}38%{opacity:1;transform:translateY(8px) scaleY(.5)}73%{opacity:1;transform:translateY(84px) scaleY(.5)}100%{opacity:0;transform:translateY(115px) scaleY(.38)}}
@keyframes keepClose {from{transform:rotateX(180deg)}to{transform:rotateX(0)}}
@keyframes keepSeal {from{opacity:0;scale:.75}to{opacity:1;scale:1}}
@keyframes keepText {from{opacity:0}to{opacity:1}}
      `}</style>
      <div className="keep-art" aria-hidden="true">
        <div className="keep-envelope" />
        <div className="keep-paper">御神籤</div>
        <div className="keep-front" />
        <div className="keep-flap" />
        <div className="keep-seal">福</div>
      </div>
      <div className="keep-copy">
        今日の一枚を持ち帰ります<span className="keep-done">小さな福を、今日のお守りに。</span>
      </div>
      <span
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        履歴からもう一度読めます
      </span>
    </div>
  );
}

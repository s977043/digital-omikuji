// Web版の描画と状態遷移で同じ時間を使用する。
export const WEB_REVEAL_TIMING = {
  pause: 350,
  rise: 2600,
  hold: 1800,
  unfold: 1450,
} as const;

export const WEB_REVEAL_DURATION =
  WEB_REVEAL_TIMING.pause +
  WEB_REVEAL_TIMING.rise +
  WEB_REVEAL_TIMING.hold +
  WEB_REVEAL_TIMING.unfold;

export const WEB_KEEP_DURATION = 3200;

// Web版の描画と状態遷移で同じ時間を使用する。
export const WEB_REVEAL_TIMING = {
  pause: 350,
  rise: 2600,
  settle: 150,
  unfold: 1450,
  openHold: 450,
} as const;

export const WEB_RISE_DURATION =
  WEB_REVEAL_TIMING.pause + WEB_REVEAL_TIMING.rise + WEB_REVEAL_TIMING.settle;

export const WEB_OPEN_DURATION = WEB_REVEAL_TIMING.unfold + WEB_REVEAL_TIMING.openHold;

export const WEB_KEEP_DURATION = 3200;

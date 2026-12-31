import React, { useMemo } from "react";
import { ImageSourcePropType } from "react-native";
import { useTranslation } from "react-i18next";
import { OmikujiResult } from "../../types/omikuji";
import { DETAIL_KEYS } from "../../data/omikujiData";
import { FORTUNE_THEMES, RankThemeId } from "../../domain/fortuneThemes";
import { THEME_DETAILS } from "../../domain/themeResults";
import { buildShareText, getFortuneText } from "../../domain";
import { FortuneDetailEntry, PaperResultCard } from "../design-system/PaperResultCard";

const illustrations: Record<RankThemeId, { source: ImageSourcePropType; label: string }> = {
  money: { source: require("../../assets/themes/money.webp"), label: "小判と福袋" },
  love: { source: require("../../assets/themes/love.webp"), label: "紅白の梅と赤い糸" },
  bond: { source: require("../../assets/themes/bond.webp"), label: "二つの水引と松" },
  courage: { source: require("../../assets/themes/courage.webp"), label: "初日の出とだるま" },
};

interface ResultPatternProps {
  fortune: OmikujiResult;
  onReset: () => void;
  onNext?: () => void;
  reducedMotion?: boolean;
  guest?: boolean;
  theme?: RankThemeId | null;
}

export function ResultPattern({
  fortune,
  onReset,
  onNext,
  guest = false,
  theme = null,
  reducedMotion = false,
}: ResultPatternProps) {
  const { t } = useTranslation();

  const themeData = guest && theme ? FORTUNE_THEMES[theme] : null;
  const { title: fortuneTitle, message: baseMessage } = useMemo(
    () => getFortuneText(t, fortune.level, fortune.messageIndex),
    [t, fortune.level, fortune.messageIndex]
  );

  const fortuneMessage = themeData ? themeData.messages[fortune.level] : baseMessage;
  const custom = guest && theme ? THEME_DETAILS[theme] : null;
  const detail = custom?.results[fortune.level];
  const detailEntries = useMemo<FortuneDetailEntry[]>(
    () =>
      custom && detail
        ? custom.labels.map((label, i) => ({ key: label, label, value: detail.values[i] }))
        : DETAIL_KEYS.map((key) => ({
            key,
            label: t(`fortune.detailLabels.${key}`),
            value: t(`fortune.details.${fortune.level}.${key}`),
          })),
    [t, fortune.level, custom, detail]
  );

  const shareText = useMemo(
    () =>
      buildShareText(t, {
        title: fortuneTitle,
        description: detail ? fortuneMessage + "\n福を招く一歩：" + detail.action : fortuneMessage,
        guest,
        theme: themeData?.label,
      }),
    [t, fortuneTitle, fortuneMessage, guest, themeData, detail]
  );

  return (
    <PaperResultCard
      fortune={fortune}
      fortuneTitle={fortuneTitle}
      fortuneMessage={fortuneMessage}
      detailEntries={detailEntries}
      shareText={shareText}
      guest={guest}
      themeLabel={themeData?.label}
      themeInk={themeData?.ink}
      themePaper={custom?.paper}
      illustration={guest && theme ? illustrations[theme].source : undefined}
      illustrationLabel={guest && theme ? illustrations[theme].label : undefined}
      action={detail?.action}
      onReset={onReset}
      onNext={onNext}
      reducedMotion={reducedMotion}
    />
  );
}

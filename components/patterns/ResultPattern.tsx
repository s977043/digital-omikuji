import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { OmikujiResult } from "../../types/omikuji";
import { DETAIL_KEYS } from "../../data/omikujiData";
import { FORTUNE_THEMES, ThemeId } from "../../domain/fortuneThemes";
import { buildShareText, getFortuneText } from "../../domain";
import { FortuneDetailEntry, PaperResultCard } from "../design-system/PaperResultCard";

interface ResultPatternProps {
  fortune: OmikujiResult;
  onReset: () => void;
  reducedMotion?: boolean;
  guest?: boolean;
  theme?: ThemeId | null;
}

export function ResultPattern({
  fortune,
  onReset,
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
  const detailEntries = useMemo<FortuneDetailEntry[]>(
    () =>
      (themeData?.detailKeys ?? DETAIL_KEYS).map((key) => ({
        key,
        label: t(`fortune.detailLabels.${key}`),
        value: t(`fortune.details.${fortune.level}.${key}`),
      })),
    [t, fortune.level, themeData]
  );

  const shareText = useMemo(
    () =>
      buildShareText({
        title: fortuneTitle,
        description: fortuneMessage,
        guest,
        theme: themeData?.label,
      }),
    [fortuneTitle, fortuneMessage, guest, themeData]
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
      onReset={onReset}
      reducedMotion={reducedMotion}
    />
  );
}

import React from "react";
import { ImageSourcePropType } from "react-native";
import { DEITIES, DeityId } from "../../domain/sevenGods";
import { buildShareText } from "../../domain/buildShareText";
import { PaperResultCard } from "../design-system/PaperResultCard";

const illustrations: Record<DeityId, ImageSourcePropType> = {
  ebisu: require("../../assets/seven/ebisu.webp"),
  daikoku: require("../../assets/seven/daikoku.webp"),
  bishamonten: require("../../assets/seven/bishamonten.webp"),
  benzaiten: require("../../assets/seven/benzaiten.webp"),
  fukurokuju: require("../../assets/seven/fukurokuju.webp"),
  jurojin: require("../../assets/seven/jurojin.webp"),
  hotei: require("../../assets/seven/hotei.webp"),
};

export function DeityResultPattern({
  deity,
  onReset,
  onNext,
  reducedMotion,
}: {
  deity: DeityId;
  onReset: () => void;
  onNext?: () => void;
  reducedMotion?: boolean;
}) {
  const god = DEITIES[deity];
  return (
    <PaperResultCard
      fortune={null}
      fortuneTitle={god.name}
      fortuneMessage={god.message}
      detailEntries={[]}
      guest
      themeLabel="七福神巡り"
      themeInk="#805016"
      themePaper="#fff6df"
      illustration={illustrations[deity]}
      reading={god.reading}
      benefit={god.benefit}
      action={god.action}
      shareFilename={`hatsufuku-${deity}.png`}
      onReset={onReset}
      onNext={onNext}
      reducedMotion={reducedMotion}
      shareText={buildShareText({
        title: god.name,
        description: `${god.benefit}\n${god.message}\n福を招く一歩：${god.action}`,
        guest: true,
        theme: "七福神巡り",
      })}
    />
  );
}

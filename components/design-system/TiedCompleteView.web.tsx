import React, { useState, useCallback } from "react";
import { router, useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "./Button";
import { FukuTreeArt } from "./FukuTreeArt.web";
import { FukuTreeSnapshot, readTree } from "../../utils/fukuTreeStorage";
import { TREE_VISUAL_LIMIT } from "./fukuTreeArt";

export function TiedCompleteView({
  onClose,
  onNext,
  reducedMotion,
  snapshot,
}: {
  onClose: () => void;
  onNext?: () => void;
  reducedMotion?: boolean;
  snapshot?: FukuTreeSnapshot | null;
}) {
  const { t } = useTranslation();
  const [shown, setShown] = useState(snapshot);
  useFocusEffect(
    useCallback(() => {
      const current = readTree();
      setShown((prev) =>
        prev?.count === current.count && prev.saved === current.saved ? prev : current
      );
    }, [])
  );
  const count = shown?.count ?? 0;
  return (
    <section
      className="fuku-complete"
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "12px 16px",
        color: "#fff9ea",
        background: "radial-gradient(ellipse at 50% 36%,#773b3c,#210e20 78%)",
        textAlign: "center",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: 420,
          margin: "0 auto",
          minHeight: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 8,
        }}
      >
        <h2 style={{ fontFamily: "ShipporiMincho_400Regular,serif", fontSize: 22, margin: 0 }}>
          {t("fortune.tiedTitle")}
        </h2>
        <p role="status" style={{ fontSize: 17, margin: 0, fontWeight: 700, color: "#ffe1ad" }}>
          {shown?.added
            ? "願いがひとつ結ばれました"
            : shown?.saved
              ? "結び目はすでに残っています"
              : "願いを結びました"}
        </p>
        <FukuTreeArt count={count} animateNew={shown?.added} reducedMotion={reducedMotion} />
        <div style={{ fontSize: 19, fontWeight: 700, color: "#ffe1ad" }} data-testid="fuku-count">
          結んだ願い {count}枚
        </div>
        <p style={{ fontSize: 13, lineHeight: 1.55, margin: 0, color: "#fff4dc" }}>
          {shown?.saved
            ? "運勢とは別に、結び目の数だけをこの端末に保存します。"
            : "結び目を端末に保存できませんでした。"}
          {count > TREE_VISUAL_LIMIT ? " 木には一部を表示しています。" : ""}
        </p>
        <div style={{ width: "100%", maxWidth: 340, display: "grid", gap: 6 }}>
          {onNext && (
            <Button
              label="別のおみくじを引く"
              onPress={onNext}
              variant="primaryRitual"
              style={{ minHeight: 48 }}
              textStyle={{ fontSize: 17 }}
            />
          )}
          <Button
            label="福結びの木を見る"
            onPress={() => router.push("/fukumusubi")}
            variant="secondaryQuiet"
            style={{ minHeight: 48 }}
            textStyle={{ fontSize: 16 }}
          />
          <Button
            label={t("common.close")}
            onPress={onClose}
            variant="textLink"
            textStyle={{ color: "#fff4dc", fontSize: 16 }}
            style={{ minHeight: 44 }}
          />
        </div>
      </div>
    </section>
  );
}

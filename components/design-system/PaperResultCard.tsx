import React, { useEffect, useRef, useState } from "react";
import {
  Image,
  ImageSourcePropType,
  Platform,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useFortuneInteraction } from "../../hooks/useFortuneInteraction";
import { FukuTreeSnapshot, tieTree } from "../../utils/fukuTreeStorage";
import { OmikujiResult } from "../../types/omikuji";
import {
  canShareFile,
  prepareWebShare,
  PreparedWebShare,
  sharePreparedImage,
  shareTextOnly,
} from "../../utils/preparedWebShare";
import { trackAnalytics } from "../../utils/webAnalytics";
import { executeShare } from "../../utils/shareUtils";
import { Button } from "./Button";
import { MotionView } from "./MotionView";
import { SurfaceCard } from "./SurfaceCard";
import { TiedCompleteView } from "./TiedCompleteView";
import { WebKeepStage } from "./WebKeepStage";
import { getComponentTokens, getStringToken } from "../../design-system";
import { getFortuneLevelColor, getPaperFortuneLevelColor } from "../../design-system/fortuneTokens";
import { COMPACT_HEIGHT_BREAKPOINT } from "../../constants/layout";

export interface FortuneDetailEntry {
  key: string;
  label: string;
  value: string;
}

interface PaperResultCardProps {
  fortune: OmikujiResult | null;
  fortuneTitle: string;
  fortuneMessage: string;
  detailEntries: FortuneDetailEntry[];
  shareText: string;
  onReset: () => void;
  onNext?: () => void;
  reducedMotion?: boolean;
  guest?: boolean;
  themeLabel?: string;
  themeInk?: string;
  themePaper?: string;
  illustration?: ImageSourcePropType;
  illustrationLabel?: string;
  reading?: string;
  benefit?: string;
  action?: string;
  shareFilename?: string;
}

export function PaperResultCard({
  fortune,
  fortuneTitle,
  fortuneMessage,
  detailEntries,
  shareText,
  onReset,
  onNext,
  guest = false,
  themeLabel,
  themeInk,
  themePaper,
  illustration,
  illustrationLabel,
  reading,
  benefit,
  action,
  shareFilename,
  reducedMotion = false,
}: PaperResultCardProps) {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const cardRef = useRef<View>(null);
  const sharing = useRef(false);
  const [busy, setBusy] = useState(false);
  const [shareFailed, setShareFailed] = useState(false);
  const [prepared, setPrepared] = useState<PreparedWebShare | null>(null);
  const [shareNotice, setShareNotice] = useState("");
  const [showShareText, setShowShareText] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(
    () => () => {
      if (prepared) URL.revokeObjectURL(prepared.url);
    },
    [prepared]
  );
  const [treeSnapshot, setTreeSnapshot] = useState<FukuTreeSnapshot | null>(null);
  const { exitAnimation, showTiedComplete, handleTie, handleKeep } = useFortuneInteraction({
    reducedMotion,
    onReset,
    onTie:
      Platform.OS === "web"
        ? () => setTreeSnapshot(tieTree(guest ? null : (fortune?.id ?? null)))
        : undefined,
  });

  const resultTokens = getComponentTokens<{
    titleColor: string;
    bodyColor: string;
    trimColor: string;
    accentColor: string;
  }>("result.paperResult");
  const isWeb = Platform.OS === "web";
  const fortuneColor = !fortune
    ? (themeInk ?? "#805016")
    : isWeb
      ? getPaperFortuneLevelColor(fortune.level)
      : getFortuneLevelColor(fortune.level);
  const readingFont = 'system-ui, -apple-system, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
  const ink = "#29221c";
  const isCompactHeight = height < COMPACT_HEIGHT_BREAKPOINT;
  // On web, scroll the physical sheet as a whole, not a clipped detail region.
  // The share target is then the complete sheet even on a short screen.
  const SheetViewport = isWeb ? ScrollView : View;
  const DetailsViewport = isWeb ? View : ScrollView;
  const detailPadding = {
    padding: isCompactHeight ? 16 : 20,
    paddingBottom: isCompactHeight ? 16 : 24,
  };
  const actionButtonStyle = {
    minHeight: isCompactHeight ? 48 : 56,
    paddingVertical: isCompactHeight ? 10 : 12,
  };

  const choiceStyle = { ...actionButtonStyle, paddingHorizontal: 8, borderWidth: 2 };
  const choiceLabel = {
    fontFamily: isWeb ? readingFont : getStringToken("primitive.typography.family.ritual"),
    fontSize: 18,
    lineHeight: 26,
    letterSpacing: 0.2,
  };

  const handleShare = async () => {
    if (sharing.current) return;
    sharing.current = true;
    setBusy(true);
    setShareFailed(false);
    setShareNotice("");
    try {
      if (isWeb) {
        if (!prepared) trackAnalytics({ event: "omikuji_share_intent", surface: "result" });
        if (prepared) {
          trackAnalytics({
            event: "omikuji_share_action",
            surface: "result",
            share_method: "image",
          });
          // The second tap is a fresh user gesture, no asynchronous render before share().
          const status = await sharePreparedImage(prepared, t("fortune.shareTitle"), shareText);
          if (status === "unavailable")
            setShareNotice("画像を保存するか、画像を開いて長押ししてください。");
          return;
        }
        const element = document.querySelector<HTMLElement>('[data-testid="share-card"]');
        if (!element) throw new Error("Share card unavailable");
        const image = await prepareWebShare(
          element,
          {
            title: fortuneTitle,
            message: fortuneMessage,
            theme: themeLabel,
            reading,
            benefit,
            action,
            details: detailEntries,
            paper: themePaper ?? "#faf4e7",
            ink: themeInk ?? "#96392d",
            hasIllustration: !!illustration,
          },
          shareFilename ?? "omikuji.png"
        );
        if (!mounted.current) {
          URL.revokeObjectURL(image.url);
          return;
        }
        setPrepared(image);
        setShareNotice("画像ができました。共有または保存を選んでください。");
        return;
      }
      await executeShare({
        shareText,
        cardRef,
        shareTitle: t("fortune.shareTitle"),
        backgroundColor: themePaper ?? "#faf4e7",
        filename: shareFilename,
        onFailure: () => setShareFailed(true),
      });
    } catch {
      if (mounted.current) setShareFailed(true);
    } finally {
      sharing.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  const handleTextShare = async () => {
    trackAnalytics({ event: "omikuji_share_action", surface: "result", share_method: "text" });
    try {
      await shareTextOnly(t("fortune.shareTitle"), shareText);
      if (!navigator.share) setShareNotice("結果の文章とリンクをコピーしました。");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setShareNotice("文章を直接共有できませんでした。下の文章をコピーしてください。");
        setShowShareText(true);
      }
    }
  };

  const handleCopyText = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(shareText);
      trackAnalytics({ event: "omikuji_share_action", surface: "result", share_method: "copy" });
      setShareNotice("結果の文章とリンクをコピーしました。");
    } catch {
      setShareNotice("下の文章を選択してコピーしてください。");
      setShowShareText(true);
    }
  };

  if (Platform.OS === "web" && exitAnimation === "keep")
    return <WebKeepStage reducedMotion={reducedMotion} />;

  if (showTiedComplete) {
    return (
      <TiedCompleteView
        reducedMotion={reducedMotion}
        onClose={onReset}
        onNext={isWeb ? onNext : undefined}
        snapshot={treeSnapshot}
      />
    );
  }

  return (
    <View
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "transparent",
        paddingHorizontal: 16,
        paddingVertical: isCompactHeight ? 12 : 24,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <MotionView
        from={{ opacity: 0, translateY: 24, scale: 0.96 }}
        animate={{
          opacity: exitAnimation ? 0 : 1,
          translateY: exitAnimation === "keep" ? 120 : exitAnimation === "tie" ? -80 : 0,
          scale: exitAnimation ? 0.92 : 1,
          rotateZ: exitAnimation === "tie" ? "12deg" : exitAnimation === "keep" ? "-8deg" : "0deg",
        }}
        transition={{
          type: "timing",
          duration: reducedMotion ? 220 : Platform.OS === "web" && !exitAnimation ? 850 : 500,
        }}
        style={{
          width: "100%",
          maxWidth: 520,
          maxHeight: "100%",
          flexShrink: 1,
          alignSelf: "center",
        }}
      >
        {isWeb && height < 620 && (
          <Text style={{ color: "#fff4dc", textAlign: "center", fontSize: 12, marginBottom: 6 }}>
            {guest ? "↓ 下へスクロールして次のおみくじへ" : "↓ 下へスクロールして結ぶ・持ち帰る"}
          </Text>
        )}
        <SheetViewport
          style={{ flexShrink: 1, minHeight: 0 }}
          {...(isWeb ? { showsVerticalScrollIndicator: true } : {})}
        >
          <View style={isWeb ? undefined : { flexShrink: 1, maxHeight: "100%", minHeight: 0 }}>
            <SurfaceCard
              variant="paperCard"
              style={{
                overflow: "hidden",
                ...(Platform.OS === "web"
                  ? {
                      backgroundColor: themePaper ?? "#faf4e7",
                      backgroundImage: `radial-gradient(ellipse at 50% 30%, #fffcf3 0%, ${themePaper ?? "#faf4e7"} 85%)`,
                      borderColor: "#bca27a",
                      borderRadius: 5,
                    }
                  : {}),
                paddingTop: 0,
                paddingHorizontal: 0,
                paddingBottom: 0,
                ...(isWeb ? {} : { maxHeight: "100%", flexShrink: 1 }),
              }}
            >
              <View
                ref={cardRef}
                testID="share-card"
                style={{
                  backgroundColor: themePaper ?? "#faf4e7",
                  ...(isWeb ? {} : { flexShrink: 1, minHeight: 0 }),
                }}
              >
                <View
                  style={{
                    backgroundColor:
                      Platform.OS === "web" ? (themeInk ?? "#96392d") : resultTokens.trimColor,
                    paddingVertical: isCompactHeight ? 10 : 14,
                    paddingHorizontal: 20,
                    borderTopLeftRadius: Platform.OS === "web" ? 4 : 12,
                    borderTopRightRadius: Platform.OS === "web" ? 4 : 12,
                  }}
                >
                  <Text
                    style={{
                      color: "white",
                      textAlign: "center",
                      fontSize: isCompactHeight ? 12 : 13,
                      letterSpacing: isCompactHeight ? 2.2 : 3,
                      fontFamily: getStringToken("primitive.typography.family.ritual"),
                    }}
                  >
                    {"初福 2027　御神籤"}
                  </Text>
                </View>

                <DetailsViewport
                  style={isWeb ? detailPadding : { flexShrink: 1, minHeight: 0 }}
                  {...(!isWeb
                    ? { contentContainerStyle: detailPadding, showsVerticalScrollIndicator: true }
                    : {})}
                >
                  {themeLabel && (
                    <Text
                      testID="result-theme"
                      style={{
                        color: themeInk ?? ink,
                        fontSize: 18,
                        fontWeight: "700",
                        textAlign: "center",
                        marginBottom: 6,
                        fontFamily: readingFont,
                      }}
                    >
                      {themeLabel}
                    </Text>
                  )}
                  <Text
                    accessibilityRole="header"
                    accessibilityLabel={
                      fortune ? `運勢は${fortuneTitle}` : `福を授ける神様は${fortuneTitle}`
                    }
                    style={{
                      fontSize: !fortune ? 36 : isCompactHeight ? 42 : 54,
                      textAlign: "center",
                      color: fortuneColor,
                      fontFamily: getStringToken("primitive.typography.family.ritual"),
                    }}
                  >
                    {fortuneTitle}
                  </Text>
                  {reading && (
                    <Text style={{ textAlign: "center", color: ink, fontSize: 15, lineHeight: 23 }}>
                      {reading}
                    </Text>
                  )}
                  {illustration && (
                    <Image
                      source={illustration}
                      accessibilityLabel={illustrationLabel ?? `${fortuneTitle}の和風イラスト`}
                      testID={fortune ? "theme-portrait" : "deity-portrait"}
                      resizeMode="contain"
                      style={{
                        width: fortune ? 96 : 156,
                        height: fortune ? 96 : 156,
                        alignSelf: "center",
                        marginTop: 8,
                        borderRadius: 8,
                      }}
                    />
                  )}
                  {benefit && (
                    <Text
                      style={{
                        textAlign: "center",
                        color: themeInk,
                        fontSize: 18,
                        fontWeight: "700",
                        lineHeight: 27,
                        marginTop: 8,
                      }}
                    >
                      ご利益：{benefit}
                    </Text>
                  )}
                  <Text
                    accessibilityRole="text"
                    style={{
                      marginTop: isCompactHeight ? 8 : 10,
                      color: isWeb ? ink : resultTokens.bodyColor,
                      fontSize: isWeb ? 18 : isCompactHeight ? 15 : 17,
                      fontWeight: isWeb ? "600" : undefined,
                      textAlign: "center",
                      lineHeight: isWeb ? 29 : isCompactHeight ? 24 : 28,
                      fontFamily: isWeb
                        ? readingFont
                        : getStringToken("primitive.typography.family.ritualBody"),
                    }}
                  >
                    {fortuneMessage}
                  </Text>

                  {detailEntries.length > 0 && (
                    <View
                      style={{
                        marginTop: isCompactHeight ? 14 : 20,
                        paddingTop: isCompactHeight ? 14 : 18,
                        borderTopWidth: 1,
                        borderTopColor: getStringToken("semantic.border.paperDivider"),
                        gap: isCompactHeight ? 10 : 14,
                      }}
                    >
                      {detailEntries.map((entry) => (
                        <View
                          key={entry.key}
                          accessible
                          accessibilityLabel={`${entry.label}。${entry.value}`}
                          style={{
                            flexDirection: "row",
                            gap: 12,
                            alignItems: "flex-start",
                          }}
                        >
                          <Text
                            style={{
                              width: isWeb ? (themeLabel ? 68 : 50) : 72,
                              color: resultTokens.titleColor,
                              fontWeight: "700",
                              ...(Platform.OS === "web"
                                ? {
                                    fontFamily: readingFont,
                                    fontSize: 16,
                                    lineHeight: 27,
                                    color: "#512a20",
                                  }
                                : {}),
                            }}
                          >
                            {entry.label}
                          </Text>
                          <Text
                            testID="fortune-detail-value"
                            style={{
                              flex: 1,
                              minWidth: 0,
                              color: resultTokens.bodyColor,
                              lineHeight: 23,
                              ...(Platform.OS === "web"
                                ? {
                                    fontFamily: readingFont,
                                    fontSize: 17,
                                    lineHeight: 27,
                                    fontWeight: "500",
                                    color: ink,
                                  }
                                : {}),
                            }}
                          >
                            {entry.value}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {action && (
                    <View
                      style={{
                        marginTop: 14,
                        padding: 12,
                        borderWidth: 1,
                        borderColor: themeInk,
                        borderRadius: 4,
                        gap: 4,
                      }}
                    >
                      <Text style={{ fontSize: 14, color: themeInk, fontWeight: "700" }}>
                        福を招く一歩
                      </Text>
                      <Text style={{ fontSize: 17, lineHeight: 26, color: ink, fontWeight: "500" }}>
                        {action}
                      </Text>
                    </View>
                  )}
                  {isWeb && (
                    <Text
                      style={{
                        color: "#51443a",
                        fontFamily: readingFont,
                        fontSize: 14,
                        lineHeight: 22,
                        marginTop: 18,
                      }}
                    >
                      {guest
                        ? "この結果は履歴に残りません。"
                        : "結ぶ・持ち帰る、どちらを選んでも履歴は消えません。"}
                    </Text>
                  )}
                </DetailsViewport>
              </View>

              <View
                style={{
                  padding: 16,
                  paddingVertical: isCompactHeight ? 12 : 16,
                  borderTopWidth: 1,
                  borderTopColor: getStringToken("semantic.border.paperDivider"),
                  gap: isCompactHeight ? 8 : 10,
                }}
              >
                {(!prepared || canShareFile(prepared.file)) && (
                  <Button
                    label={
                      busy
                        ? prepared
                          ? "共有中…"
                          : "画像を準備中…"
                        : prepared
                          ? "画像を共有する"
                          : t("common.share")
                    }
                    disabled={
                      exitAnimation !== null || busy || (!!prepared && !canShareFile(prepared.file))
                    }
                    onPress={handleShare}
                    textStyle={{
                      color: "#321c0d",
                      ...(isWeb ? { fontFamily: readingFont, fontSize: 17 } : {}),
                    }}
                    variant="utilityWarm"
                    style={actionButtonStyle}
                  />
                )}
                {shareFailed && (
                  <Text accessibilityRole="alert" style={{ color: "#842b20", fontSize: 15 }}>
                    画像を作成できませんでした。もう一度お試しください。文章でも共有できます。
                  </Text>
                )}
                {isWeb && shareNotice && (
                  <Text
                    accessibilityLiveRegion="polite"
                    style={{ color: ink, fontSize: 15, lineHeight: 22 }}
                  >
                    {shareNotice}
                  </Text>
                )}
                {isWeb && prepared && (
                  <View style={{ gap: 8 }}>
                    <a
                      className="share-download"
                      href={prepared.url}
                      download={prepared.file.name}
                      onClick={() =>
                        trackAnalytics({
                          event: "omikuji_share_action",
                          surface: "result",
                          share_method: "save",
                        })
                      }
                    >
                      画像を保存
                    </a>
                    <a
                      className="share-open"
                      onClick={() =>
                        trackAnalytics({
                          event: "omikuji_share_action",
                          surface: "result",
                          share_method: "open_image",
                        })
                      }
                      href={prepared.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      画像を開く（長押しで保存）
                    </a>
                  </View>
                )}
                {isWeb && (prepared || shareFailed) && (
                  <View style={{ gap: 4 }}>
                    <Button
                      label="文章とリンクを共有"
                      onPress={handleTextShare}
                      variant="textLink"
                      style={{ minHeight: 44 }}
                    />
                    <Button
                      label="文章をコピー"
                      onPress={handleCopyText}
                      variant="textLink"
                      style={{ minHeight: 44 }}
                    />
                  </View>
                )}
                {isWeb && showShareText && (
                  <Text
                    selectable
                    style={{
                      color: ink,
                      fontSize: 16,
                      lineHeight: 24,
                      borderColor: "#9c7846",
                      borderWidth: 1,
                      padding: 8,
                    }}
                  >
                    {shareText}
                  </Text>
                )}
                {isWeb && guest && (
                  <Text style={{ color: ink, fontSize: 13, lineHeight: 19 }}>
                    「結ぶ」と結び目の数だけが端末に残ります。
                  </Text>
                )}
                <View style={{ flexDirection: "row", gap: isCompactHeight ? 8 : 10 }}>
                  <View style={{ flex: 1 }}>
                    <Button
                      label={t("fortune.tie")}
                      onPress={handleTie}
                      disabled={exitAnimation !== null || busy}
                      variant="secondaryQuiet"
                      style={choiceStyle}
                      textStyle={choiceLabel}
                    />
                  </View>
                  {(!guest || !isWeb || !onNext) && (
                    <View style={{ flex: 1 }}>
                      <Button
                        label={guest ? "もう一枚引く" : t("fortune.keep")}
                        onPress={guest ? onReset : handleKeep}
                        disabled={exitAnimation !== null || busy}
                        variant="primaryRitual"
                        style={choiceStyle}
                        textStyle={choiceLabel}
                      />
                    </View>
                  )}
                </View>
              </View>
            </SurfaceCard>
          </View>
        </SheetViewport>
        {isWeb && onNext && !exitAnimation && (
          <View
            style={{
              flexShrink: 0,
              gap: 4,
              paddingTop: 8,
              paddingHorizontal: 2,
            }}
          >
            <Button
              label={guest ? "もう一枚引く" : "別のおみくじを引く"}
              onPress={onNext}
              disabled={busy}
              variant="secondaryQuiet"
              style={{ minHeight: 48, borderWidth: 1, borderColor: "#e7c47a" }}
              textStyle={{ color: "#fff4dc", fontFamily: readingFont, fontSize: 17 }}
              accessibilityHint="テーマ選択に戻ります。今日の一枚は変わりません"
            />
            <Text style={{ color: "#fff4dc", textAlign: "center", fontSize: 12, lineHeight: 17 }}>
              {guest
                ? "保存なし・別のテーマも選べます"
                : "七福神・恋・金みくじなど｜保存なし・今日の結果はそのまま"}
            </Text>
          </View>
        )}
      </MotionView>
      {Platform.OS === "web" && exitAnimation && (
        <View
          style={{
            position: "absolute",
            inset: 0,
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
        >
          <Text
            style={{
              color: "#fff4dc",
              fontSize: 22,
              fontFamily: getStringToken("primitive.typography.family.ritual"),
              textAlign: "center",
            }}
          >
            {exitAnimation === "tie" ? "願いを結んでいます" : "今日の一枚を持ち帰ります"}
          </Text>
        </View>
      )}
    </View>
  );
}

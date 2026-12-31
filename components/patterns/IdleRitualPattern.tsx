import { useHydratedTranslation } from "../../hooks/useHydratedTranslation";
import { WebShake } from "./WebShake";
import { ThemePicker } from "./ThemePicker";
import { ThemeSelection } from "../../domain/fortuneThemes";
import React from "react";
import { Image, Platform, Text, useWindowDimensions, View } from "react-native";
import { Button } from "../design-system/Button";
import { getStringToken } from "../../design-system";
import { COMPACT_HEIGHT_BREAKPOINT } from "../../constants/layout";

interface IdleRitualPatternProps {
  hasDrawnToday: boolean;
  shakeEnabled?: boolean;
  guest?: boolean;
  webShake?: boolean;
  onSwitchMode?: () => void;
  themeSelection?: ThemeSelection;
  onThemeChange?: (theme: ThemeSelection) => void;
  onDraw: (method?: "tap" | "shake") => void;
  onShowResult: () => void;
}

export function IdleRitualPattern({
  hasDrawnToday,
  onDraw,
  onShowResult,
  shakeEnabled = true,
  guest = false,
  webShake = false,
  onSwitchMode,
  themeSelection,
  onThemeChange,
}: IdleRitualPatternProps) {
  const { t } = useHydratedTranslation();
  const drawInstruction = t(
    Platform.OS !== "web" && shakeEnabled ? "home.shakeInstruction" : "home.tapInstruction"
  );
  const firstDrawGuide = `${t("home.dailyDrawNote")}\n${drawInstruction}`;
  const { height } = useWindowDimensions();
  const isCompactHeight = height < COMPACT_HEIGHT_BREAKPOINT;
  const isShortWeb = Platform.OS === "web" && height < 620;
  const circleSize = isShortWeb ? 92 : isCompactHeight ? 144 : 220;
  const imageSize = isShortWeb ? 82 : isCompactHeight ? 124 : 196;
  const titleFontSize = hasDrawnToday ? (isCompactHeight ? 22 : 26) : isCompactHeight ? 26 : 30;
  const titleLineHeight = hasDrawnToday ? (isCompactHeight ? 32 : 38) : isCompactHeight ? 34 : 42;

  const showThemes = guest && themeSelection !== undefined && onThemeChange !== undefined;

  return (
    <View style={{ alignItems: "center", width: "100%", maxWidth: 360 }}>
      {!showThemes && (
        <View
          testID="ritual-hero"
          style={{
            width: circleSize,
            height: circleSize,
            borderRadius: circleSize / 2,
            backgroundColor: getStringToken("semantic.surface.experience.glass"),
            borderWidth: 1,
            borderColor: getStringToken("semantic.border.glass"),
            alignItems: "center",
            justifyContent: "center",
            marginBottom: isShortWeb ? 10 : isCompactHeight ? 16 : 24,
          }}
        >
          <Image
            testID="ritual-hero-art"
            source={
              hasDrawnToday
                ? require("../../assets/omikuji_confirmed.webp")
                : require("../../assets/hatsufuku-2027.webp")
            }
            style={{ width: imageSize, height: imageSize, borderRadius: imageSize / 2 }}
            resizeMode="contain"
          />
        </View>
      )}

      <Text
        style={{
          color: getStringToken("semantic.text.primary"),
          fontSize: titleFontSize,
          lineHeight: titleLineHeight,
          textAlign: "center",
          marginBottom: isShortWeb ? 6 : isCompactHeight ? 8 : 12,
          fontFamily: getStringToken("primitive.typography.family.ritual"),
        }}
      >
        {hasDrawnToday
          ? "今日の一枚"
          : guest
            ? showThemes
              ? "もう一枚、福を引く。"
              : "何度でも引けます"
            : "今日の一枚"}
      </Text>
      <Text
        style={{
          color: getStringToken("semantic.text.primary"),
          fontSize: isCompactHeight ? 14 : 15,
          lineHeight: isCompactHeight ? 22 : 24,
          textAlign: "center",
          marginBottom: showThemes ? 10 : isShortWeb ? 8 : isCompactHeight ? 16 : 24,
          fontFamily: getStringToken("primitive.typography.family.ritualBody"),
        }}
      >
        {hasDrawnToday
          ? "今日の結果は「履歴」からも見られます"
          : guest
            ? "この結果は履歴に残りません"
            : Platform.OS === "web" && webShake
              ? t("home.dailyDrawNote")
              : firstDrawGuide}
      </Text>

      {showThemes && <ThemePicker value={themeSelection} onChange={onThemeChange} />}

      {hasDrawnToday ? (
        <Button
          label="結果をもう一度見る"
          onPress={onShowResult}
          variant="secondaryQuiet"
          accessibilityLabel="結果をもう一度見る"
          style={{ width: "100%", maxWidth: 292, minHeight: 60 }}
        />
      ) : Platform.OS === "web" && webShake ? (
        <WebShake
          key={`${guest}:${themeSelection ?? "classic"}`}
          onDraw={onDraw}
          compactPair={showThemes && isShortWeb}
        />
      ) : (
        <>
          <Button
            label={Platform.OS === "web" ? "タップして引く" : "おみくじを引く"}
            onPress={() => onDraw("tap")}
            variant="primaryRitual"
            accessibilityLabel={Platform.OS === "web" ? "タップして引く" : "おみくじを引く"}
            accessibilityHint={guest ? drawInstruction : firstDrawGuide}
            style={{ width: "100%", maxWidth: 292, minHeight: 60 }}
          />
        </>
      )}
      {onSwitchMode ? (
        <View style={{ marginTop: isShortWeb ? 10 : 14, alignItems: "center" }}>
          <Button
            label={
              guest ? "今日の一枚に戻る" : hasDrawnToday ? "もう一枚楽しむ" : "テーマ・お試しみくじ"
            }
            accessibilityLabel={
              guest
                ? "今日の一枚に戻る"
                : hasDrawnToday
                  ? "もう一枚楽しむ（保存しないモードへ）"
                  : "テーマ・お試しみくじ（保存しないモードへ）"
            }
            style={{ minHeight: 48, minWidth: 192 }}
            variant="secondaryQuiet"
            onPress={onSwitchMode}
            accessibilityHint={
              guest ? "毎日の記録に戻ります" : "履歴に残さず何度でも引ける画面に切り替えます"
            }
          />
          {!guest ? (
            <Text style={{ color: "white", marginTop: 6, fontSize: 13 }}>
              保存なし・今日の一枚はそのまま
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

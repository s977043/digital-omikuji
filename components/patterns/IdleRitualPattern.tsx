import { WebShake } from "./WebShake";
import React from "react";
import { Image, Text, useWindowDimensions, View } from "react-native";
import { Button } from "../design-system/Button";
import { getStringToken } from "../../design-system";
import { COMPACT_HEIGHT_BREAKPOINT } from "../../constants/layout";

interface IdleRitualPatternProps {
  hasDrawnToday: boolean;
  guest?: boolean;
  webShake?: boolean;
  onSwitchMode?: () => void;
  onDraw: () => void;
  onShowResult: () => void;
}

export function IdleRitualPattern({
  hasDrawnToday,
  onDraw,
  onShowResult,
  guest = false,
  webShake = false,
  onSwitchMode,
}: IdleRitualPatternProps) {
  const { height } = useWindowDimensions();
  const isCompactHeight = height < COMPACT_HEIGHT_BREAKPOINT;
  const circleSize = isCompactHeight ? 168 : 220;
  const imageSize = isCompactHeight ? 148 : 196;
  const titleFontSize = hasDrawnToday ? (isCompactHeight ? 22 : 26) : isCompactHeight ? 26 : 30;
  const titleLineHeight = hasDrawnToday ? (isCompactHeight ? 32 : 38) : isCompactHeight ? 34 : 42;

  return (
    <View style={{ alignItems: "center", width: "100%", maxWidth: 360 }}>
      <View
        style={{
          width: circleSize,
          height: circleSize,
          borderRadius: circleSize / 2,
          backgroundColor: getStringToken("semantic.surface.experience.glass"),
          borderWidth: 1,
          borderColor: getStringToken("semantic.border.glass"),
          alignItems: "center",
          justifyContent: "center",
          marginBottom: isCompactHeight ? 16 : 24,
        }}
      >
        <Image
          source={
            hasDrawnToday
              ? require("../../assets/omikuji_confirmed.webp")
              : require("../../assets/hatsufuku-2027.webp")
          }
          style={{ width: imageSize, height: imageSize, borderRadius: imageSize / 2 }}
          resizeMode="contain"
        />
      </View>

      <Text
        style={{
          color: getStringToken("semantic.text.primary"),
          fontSize: titleFontSize,
          lineHeight: titleLineHeight,
          textAlign: "center",
          marginBottom: isCompactHeight ? 8 : 12,
          fontFamily: getStringToken("primitive.typography.family.ritual"),
        }}
      >
        {hasDrawnToday ? "今日の一枚" : guest ? "何度でも引けます" : "今日の一枚"}
      </Text>
      <Text
        style={{
          color: getStringToken("semantic.text.primary"),
          fontSize: isCompactHeight ? 14 : 15,
          lineHeight: isCompactHeight ? 22 : 24,
          textAlign: "center",
          marginBottom: isCompactHeight ? 16 : 24,
          fontFamily: getStringToken("primitive.typography.family.ritualBody"),
        }}
      >
        {hasDrawnToday
          ? "今日の結果は「履歴」からも見られます"
          : guest
            ? "この結果は履歴に残りません"
            : "この端末で1日1回・履歴に保存"}
      </Text>

      {hasDrawnToday ? (
        <Button
          label="結果をもう一度見る"
          onPress={onShowResult}
          variant="secondaryQuiet"
          accessibilityLabel="結果をもう一度見る"
          style={{ width: "100%", maxWidth: 292, minHeight: 60 }}
        />
      ) : (
        <>
          <Button
            label="おみくじを引く"
            onPress={onDraw}
            variant="primaryRitual"
            accessibilityLabel="おみくじを引く"
            accessibilityHint="スマートフォンを振るか、このボタンをタップしておみくじを引きます"
            style={{ width: "100%", maxWidth: 292, minHeight: 60 }}
          />
        </>
      )}
      {webShake && !hasDrawnToday ? <WebShake key={String(guest)} onDraw={onDraw} /> : null}
      {onSwitchMode ? (
        <View style={{ marginTop: 14, alignItems: "center" }}>
          <Button
            label={guest ? "今日の一枚に戻る" : "保存しないモードへ"}
            style={{ minHeight: 48, minWidth: 192 }}
            variant="secondaryQuiet"
            onPress={onSwitchMode}
            accessibilityHint={
              guest ? "毎日の記録に戻ります" : "履歴に残さず何度でも引ける画面に切り替えます"
            }
          />
          {!guest ? (
            <Text style={{ color: "white", marginTop: 6, fontSize: 13 }}>
              ひとりでも交代でも・今日の一枚はそのまま
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

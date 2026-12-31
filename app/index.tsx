import { useHydrated } from "../hooks/useHydrated";
import React from "react";
import { Platform, Text, useWindowDimensions, View } from "react-native";
import { useHydratedTranslation } from "../hooks/useHydratedTranslation";
import Constants from "expo-constants";
import { router } from "expo-router";
import { useOmikujiLogic } from "../hooks/useOmikujiLogic";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useShakeDetection } from "../hooks/useShakeDetection";
import { useAppSettings } from "../hooks/useAppSettings";
import { useSoundEffects } from "../hooks/useSoundEffects";
import { useAppStateMachine } from "../hooks/useAppStateMachine";
import { COMPACT_HEIGHT_BREAKPOINT } from "../constants/layout";
import { VersionDisplay } from "../components/VersionDisplay";
import { ExperienceScreenTemplate } from "../components/templates/ExperienceScreenTemplate";
import { IdleRitualPattern } from "../components/patterns/IdleRitualPattern";
import { ShakingPattern } from "../components/patterns/ShakingPattern";
import { ResultPattern } from "../components/patterns/ResultPattern";
import { RitualProgressOverlay } from "../components/design-system/RitualProgressOverlay";
import { RevealStickStage } from "../components/design-system/RevealStickStage";
import { Button } from "../components/design-system/Button";
import { MuteToggle } from "../components/design-system/MuteToggle";
import { PageHeader } from "../components/design-system/PageHeader";
import { getStringToken } from "../design-system";
import { drawGuestResult, GuestResult } from "../domain/sevenGods";
import { DeityResultPattern } from "../components/patterns/DeityResultPattern";
import { trackAnalytics, trackDrawStart, DrawMethod } from "../utils/webAnalytics";
import { ThemeSelection } from "../domain/fortuneThemes";

const SHAKE_THRESHOLD = 1.8;

export default function OmikujiApp() {
  const { t } = useHydratedTranslation();
  const { height: viewportHeight } = useWindowDimensions();
  const daily = useOmikujiLogic();
  const [guest, setGuest] = React.useState(false);
  const [themeSelection, setThemeSelection] = React.useState<ThemeSelection>("random");
  const [temporary, setTemporary] = React.useState<GuestResult | null>(null);
  const drawTemporary = React.useCallback(async () => {
    const result = drawGuestResult(themeSelection);
    setTemporary(result);
    return result;
  }, [themeSelection]);
  const clearTemporary = React.useCallback(() => setTemporary(null), []);
  const fortune = guest
    ? temporary?.kind === "fortune"
      ? temporary.fortune
      : null
    : daily.fortune;
  const deity = guest && temporary?.kind === "deity" ? temporary.deity : null;
  const hasDrawnToday = !guest && daily.hasDrawnToday;
  const osReducedMotion = useReducedMotion();
  const { settings: appSettings } = useAppSettings();
  const [shortRitual, setShortRitual] = React.useState(false);
  const reducedMotion = osReducedMotion || appSettings.forceReducedMotion || shortRitual;
  const { isMuted, toggleMute, playSound } = useSoundEffects();

  const { appState, handleShakeStart, handleResultView, handleReset, handleOpen } =
    useAppStateMachine({
      reducedMotion,
      drawFortune: guest ? drawTemporary : daily.drawFortune,
      resetFortune: guest ? clearTemporary : daily.resetFortune,
      playSound,
      hasDrawnToday,
      hasFortune: fortune !== null || deity !== null,
    });

  const previousState = React.useRef(appState);
  const startDraw = React.useCallback(
    (method: DrawMethod = "tap") => {
      if (!handleShakeStart()) return;
      trackDrawStart(method, guest ? themeSelection : "classic", guest ? "theme" : "daily");
    },
    [handleShakeStart, guest, themeSelection]
  );
  React.useEffect(() => {
    const previous = previousState.current;
    if (previous === appState) return;
    previousState.current = appState;
    if (appState === "AWAITING_OPEN") trackAnalytics({ event: "omikuji_draw_ready" });
    if (appState === "OPENING") trackAnalytics({ event: "omikuji_open" });
    if (appState === "RESULT") {
      if (previous !== "IDLE")
        trackAnalytics({
          event: "omikuji_theme_drawn",
          theme: guest
            ? temporary?.kind === "deity"
              ? "seven"
              : temporary?.kind === "fortune"
                ? (temporary.theme ?? "classic")
                : "classic"
            : "classic",
        });
      trackAnalytics({
        event: previous === "IDLE" ? "omikuji_result_revisit" : "omikuji_result_view",
      });
    }
  }, [appState, guest, temporary]);
  const changeTheme = (theme: ThemeSelection) => {
    setThemeSelection(theme);
    trackAnalytics({ event: "omikuji_theme_select", theme });
  };

  // Leave the stored daily result intact and return to theme selection.
  const handleNextOmikuji = () => {
    trackAnalytics({ event: "omikuji_next" });
    handleReset();
    if (!guest) setThemeSelection("random");
    setGuest(true);
  };

  const appVariant =
    Constants.expoConfig?.extra?.appVariant ?? (__DEV__ ? "development" : "production");
  const showDebug = __DEV__ && appVariant === "development";
  const mounted = useHydrated();
  const isCompactLayout = !mounted || viewportHeight < COMPACT_HEIGHT_BREAKPOINT;

  const startSensorDraw = React.useCallback(() => startDraw("shake"), [startDraw]);
  useShakeDetection({
    enabled: appState === "IDLE" && !hasDrawnToday && appSettings.shakeEnabled,
    threshold: SHAKE_THRESHOLD,
    onShake: startSensorDraw,
  });

  const header = (
    <PageHeader
      title="新春おみくじ"
      subtitle={guest ? "初福 2027　保存なし" : "初福 2027　未年"}
      tone="experience"
      trailingAction={
        Platform.OS === "web" && appState === "IDLE" ? (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Button
              label="福結び"
              accessibilityLabel="福結びの木を見る"
              onPress={() => router.push("/fukumusubi")}
              variant="textLink"
              textStyle={{ color: "#fff4dc", fontSize: 13 }}
              style={{ minHeight: 44, paddingHorizontal: 4 }}
            />
            <Button
              label="ヘルプ"
              onPress={() => router.push("/help")}
              variant="textLink"
              textStyle={{ color: "#fff4dc", fontSize: 14 }}
              style={{ minHeight: 44, paddingHorizontal: 4 }}
            />
          </View>
        ) : undefined
      }
    />
  );

  const historyAction = (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {!guest && (
        <Button
          label="履歴"
          onPress={() => router.push("/history")}
          variant="secondaryQuiet"
          style={{ paddingHorizontal: 14 }}
          accessibilityLabel="履歴を見る"
          accessibilityHint="これまでに引いたおみくじの履歴を表示します"
        />
      )}
      {!guest && (
        <Button
          label={t("settings.openButton")}
          onPress={() => router.push("/settings")}
          variant="secondaryQuiet"
          style={{ paddingHorizontal: 14 }}
          accessibilityLabel={t("settings.openButton")}
          accessibilityHint="アプリの設定画面を開きます"
        />
      )}
    </View>
  );

  const debugAction = showDebug ? (
    <Button
      label="デバッグ"
      onPress={handleShakeStart}
      variant="utilityWarm"
      accessibilityLabel="デバッグ用に強制実行"
    />
  ) : null;

  return (
    <ExperienceScreenTemplate
      topBar={header}
      bottomLeftAction={appState === "IDLE" ? historyAction : undefined}
      bottomRightAction={
        appState === "IDLE" ? (
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {debugAction}
            {Platform.OS === "web" && !osReducedMotion && !appSettings.forceReducedMotion && (
              <Button
                label={shortRitual ? "演出：短め" : "演出：通常"}
                accessibilityLabel={shortRitual ? "演出を通常に戻す" : "演出を短く"}
                onPress={() => setShortRitual((value) => !value)}
                variant="textLink"
                textStyle={{ color: "#fff4dc" }}
                style={{ minHeight: 44, paddingHorizontal: 8 }}
              />
            )}
            <MuteToggle isMuted={isMuted} onToggle={toggleMute} />
          </View>
        ) : undefined
      }
      footer={
        appState === "IDLE" && !isCompactLayout ? (
          <View style={{ alignItems: "center", gap: 4 }}>
            <Text
              style={{
                color: getStringToken("semantic.text.experience.hint"),
                fontSize: 11,
                textAlign: "center",
              }}
            >
              {t("disclaimer.inline")}
            </Text>
            <VersionDisplay />
          </View>
        ) : undefined
      }
      focusOverlayContainer={appState === "RESULT"}
      overlayLabel={
        appState === "DRAWING"
          ? "運命を紐解いています"
          : appState === "REVEALING"
            ? "おみくじが出てきます"
            : appState === "AWAITING_OPEN"
              ? "おみくじを開く"
              : appState === "OPENING"
                ? "おみくじを開いています"
                : appState === "RESULT" && (fortune || deity)
                  ? "おみくじ結果"
                  : undefined
      }
      overlay={
        appState === "DRAWING" ? (
          <RitualProgressOverlay reducedMotion={reducedMotion} />
        ) : appState === "REVEALING" || appState === "AWAITING_OPEN" || appState === "OPENING" ? (
          <RevealStickStage
            reducedMotion={reducedMotion}
            phase={
              appState === "OPENING" ? "opening" : appState === "AWAITING_OPEN" ? "ready" : "rising"
            }
            onOpen={handleOpen}
          />
        ) : appState === "RESULT" && deity ? (
          <DeityResultPattern
            deity={deity}
            onReset={handleReset}
            onNext={handleNextOmikuji}
            reducedMotion={reducedMotion}
          />
        ) : appState === "RESULT" && fortune ? (
          <ResultPattern
            guest={guest}
            theme={guest && temporary?.kind === "fortune" ? temporary.theme : null}
            fortune={fortune}
            onReset={handleReset}
            onNext={Platform.OS === "web" ? handleNextOmikuji : undefined}
            reducedMotion={reducedMotion}
          />
        ) : null
      }
    >
      {appState === "IDLE" ? (
        <IdleRitualPattern
          webShake={Platform.OS === "web" && appSettings.shakeEnabled}
          hasDrawnToday={hasDrawnToday}
          shakeEnabled={appSettings.shakeEnabled}
          onDraw={startDraw}
          onShowResult={handleResultView}
          guest={guest}
          themeSelection={Platform.OS === "web" ? themeSelection : undefined}
          onThemeChange={Platform.OS === "web" ? changeTheme : undefined}
          onSwitchMode={
            Platform.OS === "web"
              ? () => {
                  clearTemporary();
                  if (!guest) setThemeSelection("random");
                  setGuest(!guest);
                }
              : undefined
          }
        />
      ) : null}

      {appState === "SHAKING" ? <ShakingPattern reducedMotion={reducedMotion} /> : null}
    </ExperienceScreenTemplate>
  );
}

import { useHydrated } from "../../hooks/useHydrated";
import React, { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { Button } from "../design-system/Button";

type MotionAPI = typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> };
type MotionState = "ready" | "pending" | "armed" | "failed";

export function WebShake({
  onDraw,
  compactPair = false,
}: {
  onDraw: (method: "tap" | "shake") => void;
  compactPair?: boolean;
}) {
  const [state, setState] = useState<MotionState>("ready");
  const [oneShake, setOneShake] = useState(false);
  const draw = useRef(onDraw);
  const mode = useRef<MotionState>("ready");
  const generation = useRef(0);
  const hydrated = useHydrated();
  useEffect(() => {
    draw.current = onDraw;
  }, [onDraw]);
  useEffect(
    () => () => {
      generation.current += 1;
      mode.current = "ready";
    },
    []
  );

  const supported =
    hydrated &&
    typeof window !== "undefined" &&
    window.isSecureContext &&
    !!window.DeviceMotionEvent &&
    navigator.maxTouchPoints > 0;
  const shakePrimary = supported && state !== "failed";

  function transition(next: MotionState) {
    mode.current = next;
    setState(next);
  }
  function tapDraw() {
    generation.current += 1;
    transition("ready");
    onDraw("tap");
  }
  async function activate() {
    if (mode.current === "pending") return;
    if (mode.current === "armed") {
      transition("ready");
      setOneShake(false);
      return;
    }
    setOneShake(false);
    transition("pending");
    const request = ++generation.current;
    try {
      const api = window.DeviceMotionEvent as MotionAPI;
      const allowed = !api.requestPermission || (await api.requestPermission()) === "granted";
      if (generation.current === request)
        transition(allowed && !document.hidden ? "armed" : "failed");
    } catch {
      if (generation.current === request) transition("failed");
    }
  }
  useEffect(() => {
    if (state !== "armed") return;
    let first: number | undefined;
    let released = true;
    let fired = false;
    let reset: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
      mode.current = "ready";
      setState("ready");
      setOneShake(false);
    };
    const motion = (event: DeviceMotionEvent) => {
      if (fired || mode.current !== "armed" || document.hidden) return;
      const a = event.accelerationIncludingGravity;
      if (!a || a.x == null || a.y == null || a.z == null) return;
      const force = Math.hypot(a.x, a.y, a.z);
      if (!Number.isFinite(force)) return;
      // A new peak requires a return toward resting acceleration; sustained shocks count once.
      if (force <= 13.5) {
        released = true;
        return;
      }
      if (force < 17.65 || !released) return;
      released = false;
      const now = performance.now();
      if (first === undefined || now - first > 1800) {
        first = now;
        setOneShake(true);
        clearTimeout(reset);
        reset = setTimeout(() => {
          first = undefined;
          setOneShake(false);
        }, 1800);
        return;
      }
      if (now - first < 100) return;
      fired = true;
      stop();
      draw.current("shake");
    };
    const timeout = setTimeout(() => {
      mode.current = "failed";
      setState("failed");
      setOneShake(false);
    }, 15000);
    window.addEventListener("devicemotion", motion);
    document.addEventListener("visibilitychange", stop);
    return () => {
      clearTimeout(timeout);
      clearTimeout(reset);
      window.removeEventListener("devicemotion", motion);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [state]);

  const compact = compactPair && supported;
  const style = {
    width: "100%" as const,
    minHeight: 48,
    ...(compact ? { paddingHorizontal: 6 } : {}),
  };
  // Do not expose a tappable server-rendered CTA that changes position during hydration.
  if (!hydrated) return <View style={{ width: "100%", maxWidth: 292, minHeight: 60 }} />;
  const shakeLabel =
    state === "armed"
      ? oneShake
        ? "あと1回・中止"
        : "軽く2回振ってください・中止"
      : state === "pending"
        ? "動きの許可を確認中"
        : state === "failed"
          ? "振って引く（再試行）"
          : "振って引く（軽く2回）";
  const shortShakeLabel =
    state === "armed"
      ? oneShake
        ? "あと1回・中止"
        : "軽く2回・中止"
      : state === "pending"
        ? "許可を確認中"
        : state === "failed"
          ? "振る（再試行）"
          : "振って引く";
  const tap = (
    <Button
      label="タップして引く"
      variant={shakePrimary ? "secondaryQuiet" : "primaryRitual"}
      style={{ ...style, minHeight: compact ? 52 : shakePrimary ? 48 : 60 }}
      textStyle={
        compact ? { fontSize: 14, letterSpacing: 0 } : shakePrimary ? { fontSize: 17 } : undefined
      }
      onPress={tapDraw}
      accessibilityHint="振る操作や動きの許可なしで抽選を始めます"
    />
  );
  const shake = supported && (
    <Button
      variant={shakePrimary ? "primaryRitual" : "secondaryQuiet"}
      style={{ ...style, minHeight: compact ? 52 : shakePrimary ? 60 : 48 }}
      textStyle={{
        fontSize: compact ? 14 : state === "armed" ? 17 : 18,
        letterSpacing: compact ? 0 : 0.5,
      }}
      disabled={state === "pending"}
      label={compact ? shortShakeLabel : shakeLabel}
      accessibilityLabel={shakeLabel}
      accessibilityHint={
        state === "armed"
          ? "タップすると振る操作を中止します"
          : "押してから端末の動きを許可し、軽く2回振ります"
      }
      onPress={activate}
    />
  );
  return (
    <View style={{ alignItems: "center", width: "100%", maxWidth: 292, gap: 8 }}>
      {compact ? (
        <View style={{ flexDirection: "row", width: "100%", gap: 8, alignItems: "center" }}>
          <View style={{ flex: 1 }}>{shakePrimary ? shake : tap}</View>
          <View style={{ flex: 1 }}>{shakePrimary ? tap : shake}</View>
        </View>
      ) : shakePrimary ? (
        shake
      ) : (
        tap
      )}
      {supported && (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: "#fff4dc", textAlign: "center", fontSize: 12, lineHeight: 17 }}
        >
          {state === "failed"
            ? "動きの許可や検出ができません。タップでも引けます。"
            : state === "armed"
              ? oneShake
                ? "1 / 2　あと1回、軽く振ってください"
                : "0 / 2　スマホを軽く2回振ってください"
              : state === "pending"
                ? "許可画面を確認してください。タップでも引けます。"
                : "押してから軽く2回。動きの許可が必要な場合があります。"}
        </Text>
      )}
      {!compact && (shakePrimary ? tap : shake)}
    </View>
  );
}

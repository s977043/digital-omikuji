import { useHydrated } from "../../hooks/useHydrated";
import React, { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { Button } from "../design-system/Button";

type MotionAPI = typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> };

export function WebShake({ onDraw }: { onDraw: () => void }) {
  const [state, setState] = useState<"ready" | "pending" | "armed" | "failed">("ready");
  const [oneShake, setOneShake] = useState(false);
  const draw = useRef(onDraw);
  const hydrated = useHydrated();
  useEffect(() => {
    draw.current = onDraw;
  }, [onDraw]);
  async function activate() {
    if (state === "armed") {
      setState("ready");
      return;
    }
    setOneShake(false);
    setState("pending");
    try {
      const api = window.DeviceMotionEvent as MotionAPI;
      const allowed = !api.requestPermission || (await api.requestPermission()) === "granted";
      setState(allowed ? "armed" : "failed");
    } catch {
      setState("failed");
    }
  }
  useEffect(() => {
    if (state !== "armed") return;
    let first: number | undefined;
    let fired = false;
    let reset: ReturnType<typeof setTimeout> | undefined;
    const stop = () => setState("ready");
    const motion = (event: DeviceMotionEvent) => {
      if (fired || document.hidden) return;
      const a = event.accelerationIncludingGravity;
      if (!a || a.x == null || a.y == null || a.z == null || Math.hypot(a.x, a.y, a.z) < 17.65)
        return;
      // Require two peaks, not consecutive samples from a single bump.
      const now = performance.now();
      if (first === undefined || now - first > 1800) {
        first = now;
        setOneShake(true);
        clearTimeout(reset);
        reset = setTimeout(() => setOneShake(false), 1800);
        return;
      }
      if (now - first < 100) return;
      fired = true;
      stop();
      draw.current();
    };
    const timeout = setTimeout(() => setState("failed"), 15000);
    window.addEventListener("devicemotion", motion);
    document.addEventListener("visibilitychange", stop);
    return () => {
      clearTimeout(timeout);
      clearTimeout(reset);
      window.removeEventListener("devicemotion", motion);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [state]);
  if (
    !hydrated ||
    typeof window === "undefined" ||
    !window.isSecureContext ||
    !window.DeviceMotionEvent ||
    !(navigator.maxTouchPoints > 0)
  )
    return null;
  return (
    <View style={{ alignItems: "center", marginTop: 8 }}>
      {state === "failed" && (
        <Text accessibilityLiveRegion="polite" style={{ color: "white", textAlign: "center" }}>
          動きを検出できません。タップでも引けます
        </Text>
      )}
      <Button
        variant="secondaryQuiet"
        style={{
          minHeight: 48,
          paddingVertical: 8,
          ...(state === "armed"
            ? { borderColor: "#ffdb87", borderWidth: 2, backgroundColor: "#75351d" }
            : {}),
        }}
        disabled={state === "pending"}
        label={
          state === "armed"
            ? oneShake
              ? "あと1回・中止"
              : "軽く2回振ってください・中止"
            : state === "pending"
              ? "許可を確認中"
              : "振って引く（軽く2回）"
        }
        onPress={activate}
      />
    </View>
  );
}

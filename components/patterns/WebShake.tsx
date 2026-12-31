import React, { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { Button } from "../design-system/Button";

type MotionAPI = typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> };

export function WebShake({ onDraw }: { onDraw: () => void }) {
  const [state, setState] = useState<"hidden" | "ready" | "pending" | "armed" | "failed">("hidden");
  const draw = useRef(onDraw);
  draw.current = onDraw;
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.isSecureContext &&
      window.DeviceMotionEvent &&
      navigator.maxTouchPoints > 0
    )
      setState("ready");
  }, []);
  async function activate() {
    if (state === "armed") {
      setState("ready");
      return;
    }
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
    const stop = () => setState("ready");
    const motion = (event: DeviceMotionEvent) => {
      if (fired || document.hidden) return;
      const a = event.accelerationIncludingGravity;
      if (!a || a.x == null || a.y == null || a.z == null || Math.hypot(a.x, a.y, a.z) < 17.65)
        return;
      // Require two peaks, not consecutive samples from a single bump.
      const now = performance.now();
      if (first === undefined || now - first > 850) {
        first = now;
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
      window.removeEventListener("devicemotion", motion);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [state]);
  if (state === "hidden") return null;
  return (
    <View style={{ alignItems: "center", marginTop: 8 }}>
      {state === "failed" && (
        <Text accessibilityLiveRegion="polite" style={{ color: "white", textAlign: "center" }}>
          動きを検出できません。タップでも引けます
        </Text>
      )}
      <Button
        variant="secondaryQuiet"
        style={{ minHeight: 44, paddingVertical: 8 }}
        disabled={state === "pending"}
        label={
          state === "armed"
            ? "軽く2回振ってください・中止"
            : state === "pending"
              ? "許可を確認中"
              : "振って引く（軽く2回）"
        }
        onPress={activate}
      />
    </View>
  );
}

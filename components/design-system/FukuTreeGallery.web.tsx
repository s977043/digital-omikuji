import React, { useEffect, useRef, useState } from "react";
import { router } from "expo-router";
import { Button } from "./Button";
import { FukuTreeArt } from "./FukuTreeArt.web";
import { TREE_VISUAL_LIMIT } from "./fukuTreeArt";
import { clearTree, FukuTreeSnapshot, readTree } from "../../utils/fukuTreeStorage";
import { trackAnalytics } from "../../utils/webAnalytics";
import { prepareTreeShare } from "../../utils/fukuTreeShare";
import { canShareFile, PreparedWebShare, sharePreparedImage } from "../../utils/preparedWebShare";
import { navigateBackOrReplace } from "../../utils/navigation";

export function FukuTreeGallery() {
  const [tree, setTree] = useState<FukuTreeSnapshot | null>(null);
  const [prepared, setPrepared] = useState<PreparedWebShare | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [confirm, setConfirm] = useState(false);
  const generation = useRef(0);
  const artRef = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  useEffect(() => {
    const invalidate = () => {
      generation.current++;
    };
    const refresh = () => {
      invalidate();
      pending.current = false;
      setBusy(false);
      setPrepared(null);
      setTree(readTree());
    };
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === "hatsufuku_tree_v1") refresh();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      invalidate();
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  useEffect(
    () => () => {
      if (prepared) URL.revokeObjectURL(prepared.url);
    },
    [prepared]
  );
  async function prepare() {
    if (!tree || pending.current || !artRef.current) return;
    trackAnalytics({ event: "omikuji_share_intent", surface: "tree" });
    pending.current = true;
    setBusy(true);
    setNotice("");
    const request = ++generation.current;
    try {
      const result = await prepareTreeShare(tree.count, artRef.current);
      if (request !== generation.current) {
        URL.revokeObjectURL(result.url);
        return;
      }
      setPrepared(result);
      setNotice("画像を準備しました。共有先を選ぶまでは送信されません。");
    } catch {
      if (request === generation.current)
        setNotice("画像の準備ができませんでした。もう一度お試しください。");
    } finally {
      if (request === generation.current) {
        pending.current = false;
        setBusy(false);
      }
    }
  }
  async function share() {
    if (!prepared) return;
    trackAnalytics({ event: "omikuji_share_action", surface: "tree", share_method: "image" });
    const result = await sharePreparedImage(
      prepared,
      "初福2027 福結びの木",
      `結んだ願い ${tree?.count ?? 0}枚`
    );
    if (result === "unavailable") setNotice("画像を保存して共有できます。");
    else if (result === "cancelled") setNotice("共有をキャンセルしました。");
  }
  return (
    <main
      className="fuku-gallery"
      style={{
        height: "100dvh",
        overflowY: "auto",
        background: "radial-gradient(ellipse at 50% 30%,#773b3c,#210e20 80%)",
        color: "#fff9ea",
        padding: "16px 18px max(18px,env(safe-area-inset-bottom))",
        boxSizing: "border-box",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 420, margin: "0 auto", display: "grid", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "flex-start" }}>
          <Button
            label="← 戻る"
            onPress={() => navigateBackOrReplace(router)}
            variant="textLink"
            textStyle={{ color: "#fff9ea" }}
            style={{ minHeight: 44 }}
          />
        </div>
        <h1 style={{ fontFamily: "ShipporiMincho_400Regular,serif", fontSize: 26, margin: 0 }}>
          福結びの木
        </h1>
        {tree ? (
          <>
            <div aria-live="polite" style={{ fontSize: 20, fontWeight: 700, color: "#ffe1ad" }}>
              結んだ願い {tree.count}枚
            </div>
            <FukuTreeArt count={tree.count} reducedMotion artRef={artRef} />
            <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0, color: "#fff4dc" }}>
              {tree.count === 0
                ? "結んだおみくじが、この木に残ります。"
                : tree.count > TREE_VISUAL_LIMIT
                  ? "木には願いの一部を表示しています。合計はすべての結び目です。"
                  : "ひとつひとつの願いが、この木に。"}
              <br />
              {tree.saved
                ? "結び目の数だけをこの端末に保存します。運勢は保存しません。"
                : "端末に保存できませんでした。"}
            </p>
            {tree.count > 0 && (
              <Button
                label={busy ? "画像を準備中…" : "福結びの木をシェア"}
                onPress={prepare}
                disabled={busy}
                variant="primaryRitual"
                style={{ minHeight: 52 }}
                textStyle={{ fontSize: 17 }}
              />
            )}
            {prepared && (
              <div style={{ display: "grid", gap: 6 }}>
                {canShareFile(prepared.file) && (
                  <Button label="画像を共有する" onPress={share} variant="utilityWarm" />
                )}
                <a
                  href={prepared.url}
                  download={prepared.file.name}
                  onClick={() =>
                    trackAnalytics({
                      event: "omikuji_share_action",
                      surface: "tree",
                      share_method: "save",
                    })
                  }
                  style={{ color: "#fff4dc", padding: 12 }}
                >
                  画像を保存
                </a>
                <a
                  href={prepared.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    trackAnalytics({
                      event: "omikuji_share_action",
                      surface: "tree",
                      share_method: "open_image",
                    })
                  }
                  style={{ color: "#fff4dc", padding: 12 }}
                >
                  画像を開く（長押しで保存）
                </a>
              </div>
            )}
            {notice && (
              <p role="status" style={{ fontSize: 14, color: "#ffe1ad", margin: 0 }}>
                {notice}
              </p>
            )}
            <Button
              label="おみくじに戻る"
              onPress={() => navigateBackOrReplace(router)}
              variant="secondaryQuiet"
              style={{ minHeight: 48 }}
            />
            {tree.count > 0 &&
              (!confirm ? (
                <Button
                  label="結び目を消去"
                  onPress={() => setConfirm(true)}
                  variant="textLink"
                  textStyle={{ color: "#ffe1ad", fontSize: 13 }}
                  style={{ minHeight: 44 }}
                />
              ) : (
                <div style={{ display: "grid", gap: 8 }}>
                  <p role="alert" style={{ margin: 0 }}>
                    結び目だけをすべて消去しますか？おみくじの履歴は消えません。
                  </p>
                  <Button
                    label="消去する"
                    onPress={() => {
                      generation.current++;
                      pending.current = false;
                      setBusy(false);
                      const next = clearTree();
                      setTree(next);
                      setPrepared(null);
                      setConfirm(false);
                      setNotice(next.saved ? "結び目を消去しました。" : "消去できませんでした。");
                    }}
                    variant="secondaryQuiet"
                  />
                  <Button
                    label="キャンセル"
                    onPress={() => setConfirm(false)}
                    variant="textLink"
                    textStyle={{ color: "#fff4dc" }}
                  />
                </div>
              ))}
          </>
        ) : (
          <p role="status">読み込み中…</p>
        )}
      </div>
    </main>
  );
}

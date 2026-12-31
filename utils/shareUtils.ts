import { Platform, Share, View } from "react-native";
import { captureRef } from "react-native-view-shot";
import type React from "react";
import { reportSilentError } from "./errorReporter";

/**
 * `executeShare` の呼び出しオプション。
 *
 * - `shareText`: シェア時のメッセージ本文（必須）
 * - `cardRef`: ネイティブ環境で `captureRef` に渡す View ref
 * - `webCardSelector`: Web 環境で HTML 要素を取得する CSS セレクタ
 * - `shareTitle`: Web の `navigator.share` や Android ダイアログのタイトル
 * - `backgroundColor`: Web の `html-to-image` に渡す背景色
 */
export interface ExecuteShareOptions {
  shareText: string;
  cardRef?: React.RefObject<View | null>;
  webCardSelector?: string;
  shareTitle?: string;
  backgroundColor?: string;
  filename?: string;
  onFailure?: () => void;
}

const DEFAULT_WEB_CARD_SELECTOR = '[data-testid="share-card"], [testID="share-card"]';

/**
 * テスト容易性のため dynamic import を内部オブジェクトに切り出す。
 * `jest.spyOn(internal, "captureWebImage")` で差し替え可能にする。
 * production では `html-to-image` を遅延ロードし Web 初期バンドルに含めない。
 */
export const internal = {
  async captureWebImage(element: HTMLElement, backgroundColor?: string): Promise<string> {
    const { toPng } = await import("html-to-image");
    return toPng(element, backgroundColor ? { backgroundColor } : {});
  },
};

/**
 * プラットフォーム別にシェア処理を実行する。
 *
 * - **Web**: `html-to-image` で画面をキャプチャし、`navigator.share` または
 *   ダウンロードリンクでフォールバック。
 * - **iOS / Android**: `captureRef` でネイティブスクリーンショットを生成し、
 *   `Share.share` を呼び出す（iOS は url、Android は dialogTitle を渡す）。
 *
 * 個々のエラーは `console.error` で記録しつつテキストのみの共有にフォールバックし、
 * ユーザー体験を阻害しないように設計されている。
 */
export async function executeShare(options: ExecuteShareOptions): Promise<void> {
  const {
    shareText,
    cardRef,
    webCardSelector = DEFAULT_WEB_CARD_SELECTOR,
    shareTitle,
    backgroundColor,
    filename = "omikuji.png",
    onFailure,
  } = options;

  try {
    if (Platform.OS === "web") {
      // Web では Share.share (React Native API) が使えないため、
      // tryWebShare のみで完結する。失敗してもネイティブにフォールバックしない。
      if (!(await tryWebShare(shareText, webCardSelector, shareTitle, backgroundColor, filename)))
        onFailure?.();
      return;
    }

    const imageUri = cardRef?.current ? await tryCaptureNative(cardRef) : undefined;

    await Share.share(
      {
        message: shareText,
        ...(imageUri && Platform.OS === "ios" ? { url: imageUri } : {}),
      },
      {
        ...(imageUri && Platform.OS === "android" && shareTitle ? { dialogTitle: shareTitle } : {}),
      }
    );
  } catch (error) {
    onFailure?.();
    reportSilentError("Sharing failed", error, {
      source: "shareUtils",
      operation: "executeShare",
      category: "recoverable",
      severity: "warning",
      metadata: { platform: Platform.OS },
    });
  }
}

/**
 * Web 環境で `html-to-image` を使って画像を生成し、`navigator.share` または
 * ダウンロードリンクで共有する。成功したかどうかを返す。
 */
async function tryWebShare(
  shareText: string,
  webCardSelector: string,
  shareTitle: string | undefined,
  backgroundColor: string | undefined,
  filename: string
): Promise<boolean> {
  try {
    // 要素を先にチェックすることで、対象が存在しない/document が無い場合は
    // 重い html-to-image モジュールの dynamic import を回避する
    const element = globalThis.document?.querySelector?.(webCardSelector) as HTMLElement | null;
    if (!element) return false;

    const dataUrl = await internal.captureWebImage(element, backgroundColor);

    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const file = new File([blob], filename, { type: "image/png" });

    const downloadImage = () => {
      const link = document.createElement("a");
      link.download = filename;
      link.href = dataUrl;
      link.click();
    };

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          ...(shareTitle ? { title: shareTitle } : {}),
          text: shareText,
        });
      } catch (error) {
        // Safari can lose transient user activation while the PNG is rendered.
        // Offer the same PNG through the existing download path; never auto-post.
        if (error instanceof DOMException && error.name === "NotAllowedError") downloadImage();
        else throw error;
      }
    } else {
      downloadImage();
    }
    return true;
  } catch (webShareError) {
    // ユーザーが Web Share ダイアログをキャンセルした場合は AbortError が投げられるが、
    // これは正常動作でありエラーログする必要はない。
    if (webShareError instanceof DOMException && webShareError.name === "AbortError") {
      return true; // ダイアログは表示されたのでシェア処理自体は成功扱い
    }
    reportSilentError("Web sharing failed", webShareError, {
      source: "shareUtils",
      operation: "tryWebShare",
      category: "recoverable",
      severity: "warning",
    });
    return false;
  }
}

/**
 * `captureRef` でネイティブ画像キャプチャを試みる。失敗した場合は undefined を返し、
 * テキストのみのシェアにフォールバックできるようにする。
 */
async function tryCaptureNative(
  cardRef: React.RefObject<View | null>
): Promise<string | undefined> {
  try {
    return await captureRef(cardRef, { format: "png", quality: 0.8 });
  } catch (captureError) {
    reportSilentError("Image capture failed", captureError, {
      source: "shareUtils",
      operation: "tryCaptureNative",
      category: "recoverable",
      severity: "warning",
    });
    return undefined;
  }
}

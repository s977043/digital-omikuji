import { renderShareCard, ShareCardContent } from "./canvasShareCard";

export interface PreparedWebShare {
  file: File;
  url: string;
}

export async function prepareWebShare(
  element: HTMLElement,
  content: ShareCardContent,
  filename: string
): Promise<PreparedWebShare> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const blob = await Promise.race([
    renderShareCard(element, content),
    new Promise<Blob>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Image preparation timed out")), 15000);
    }),
  ]).finally(() => clearTimeout(timer));

  if (!blob.size || blob.type !== "image/png") throw new Error("PNG generation failed");
  const file = new File([blob], filename, { type: "image/png" });
  return { file, url: URL.createObjectURL(file) };
}

export function canShareFile(file: File): boolean {
  try {
    return (
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] })
    );
  } catch {
    return false;
  }
}

// Must be invoked from a fresh user gesture. Do not await image generation here.
export async function sharePreparedImage(
  prepared: PreparedWebShare,
  title: string,
  text: string
): Promise<"shared" | "cancelled" | "unavailable"> {
  if (!canShareFile(prepared.file)) return "unavailable";
  try {
    await navigator.share({ files: [prepared.file], title, text });
    return "shared";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    return "unavailable";
  }
}

export function shareTextOnly(title: string, text: string): Promise<void> {
  if (typeof navigator.share === "function") return navigator.share({ title, text });
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return Promise.reject(new Error("Text sharing unavailable"));
}

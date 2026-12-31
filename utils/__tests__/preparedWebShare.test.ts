import { canShareFile, sharePreparedImage } from "../preparedWebShare";

describe("prepared image sharing", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const prepared = { file: { name: "test.png" } as File, url: "blob:example" };
  afterEach(() => {
    if (original) Object.defineProperty(globalThis, "navigator", original);
    else Reflect.deleteProperty(globalThis, "navigator");
  });
  it("calls the native share synchronously during the new gesture", async () => {
    const share = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { canShare: () => true, share },
    });
    const result = sharePreparedImage(prepared, "title", "text");
    expect(share).toHaveBeenCalledWith({ files: [prepared.file], title: "title", text: "text" });
    await expect(result).resolves.toBe("shared");
  });
  it("keeps prepared file for saving if native share rejects", async () => {
    const share = jest.fn().mockRejectedValue(new DOMException("blocked", "NotAllowedError"));
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { canShare: () => true, share },
    });
    await expect(sharePreparedImage(prepared, "title", "text")).resolves.toBe("unavailable");
  });
  it("does not report cancellation as a failure", async () => {
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: {
        canShare: () => true,
        share: jest.fn().mockRejectedValue(new DOMException("cancel", "AbortError")),
      },
    });
    await expect(sharePreparedImage(prepared, "title", "text")).resolves.toBe("cancelled");
  });
  it("handles browsers without file sharing", async () => {
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: {} });
    expect(canShareFile(prepared.file)).toBe(false);
    await expect(sharePreparedImage(prepared, "title", "text")).resolves.toBe("unavailable");
  });
});

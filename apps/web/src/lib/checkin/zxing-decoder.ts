import type { BrowserQRCodeReader } from "@zxing/browser";

let zxingReaderPromise: Promise<BrowserQRCodeReader> | null = null;

export async function getZxingQrReader(): Promise<BrowserQRCodeReader> {
  if (!zxingReaderPromise) {
    zxingReaderPromise = import("@zxing/browser").then(
      ({ BrowserQRCodeReader: Reader }) => new Reader(),
    );
  }
  return zxingReaderPromise;
}

export function decodeFromCanvasWithZxing(
  reader: BrowserQRCodeReader,
  canvas: HTMLCanvasElement,
): string | null {
  try {
    const result = reader.decodeFromCanvas(canvas);
    return result?.getText() ?? null;
  } catch {
    return null;
  }
}

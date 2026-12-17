import type { BrowserQRCodeReader } from "@zxing/browser";
import {
  createNativeQrDetector,
  isNativeQrDetectorSupported,
} from "./native-detector";
import {
  decodeFromCanvasWithZxing,
  getZxingQrReader,
} from "./zxing-decoder";

export type QrDecoderEngine = "native-barcode-detector" | "zxing-browser";

export interface QrFrameDecodeOutcome {
  kind: "none" | "decoded" | "multiple";
  text?: string;
  engine: QrDecoderEngine;
}

export interface QrDecoderSession {
  engine: QrDecoderEngine;
  decodeFrame: (canvas: HTMLCanvasElement) => Promise<QrFrameDecodeOutcome>;
}

export async function createQrDecoderSession(): Promise<QrDecoderSession> {
  const nativeSupported = await isNativeQrDetectorSupported();
  if (nativeSupported) {
    const detector = createNativeQrDetector();
    if (detector) {
      return {
        engine: "native-barcode-detector",
        async decodeFrame(canvas) {
          const results = await detector.detect(canvas);
          if (!results || results.length === 0) {
            return { kind: "none", engine: "native-barcode-detector" };
          }
          if (results.length > 1) {
            return { kind: "multiple", engine: "native-barcode-detector" };
          }
          const text = results[0]?.rawValue?.trim();
          if (!text) {
            return { kind: "none", engine: "native-barcode-detector" };
          }
          return { kind: "decoded", text, engine: "native-barcode-detector" };
        },
      };
    }
  }

  let zxingReader: BrowserQRCodeReader;
  try {
    zxingReader = await getZxingQrReader();
  } catch {
    throw new Error("QR okuma bileşeni başlatılamadı.");
  }

  return {
    engine: "zxing-browser",
    async decodeFrame(canvas) {
      const text = decodeFromCanvasWithZxing(zxingReader, canvas);
      if (!text) {
        return { kind: "none", engine: "zxing-browser" };
      }
      return { kind: "decoded", text: text.trim(), engine: "zxing-browser" };
    },
  };
}

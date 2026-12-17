export interface NativeBarcodeResult {
  rawValue?: string;
}

interface BarcodeDetectorInstance {
  detect(source: ImageBitmapSource): Promise<NativeBarcodeResult[]>;
}

interface BarcodeDetectorConstructor {
  new (options?: { formats?: string[] }): BarcodeDetectorInstance;
  getSupportedFormats?: () => Promise<string[]>;
}

export async function isNativeQrDetectorSupported(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const ctor = (
    window as unknown as { BarcodeDetector?: BarcodeDetectorConstructor }
  ).BarcodeDetector;
  if (!ctor) return false;

  try {
    if (typeof ctor.getSupportedFormats === "function") {
      const formats = await ctor.getSupportedFormats();
      return Array.isArray(formats) && formats.includes("qr_code");
    }
    return true;
  } catch {
    return false;
  }
}

export function createNativeQrDetector(): BarcodeDetectorInstance | null {
  if (typeof window === "undefined") return null;
  const ctor = (
    window as unknown as { BarcodeDetector?: BarcodeDetectorConstructor }
  ).BarcodeDetector;
  if (!ctor) return null;

  try {
    return new ctor({ formats: ["qr_code"] });
  } catch {
    return null;
  }
}

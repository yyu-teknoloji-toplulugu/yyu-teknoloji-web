import type { CheckInOutcomeCode } from "@/types/checkin-admin";

export type SoundVolumeLevel = "low" | "medium" | "high";

const VOLUME_GAIN_MAP: Record<SoundVolumeLevel, number> = {
  low: 0.08,
  medium: 0.16,
  high: 0.28,
};

let sharedAudioContext: AudioContext | null = null;

function getAudioContextClass():
  | (new () => AudioContext)
  | undefined {
  if (typeof window === "undefined") return undefined;
  const win = window as Window & {
    webkitAudioContext?: new () => AudioContext;
  };
  return window.AudioContext ?? win.webkitAudioContext;
}

export function isWebAudioSupported(): boolean {
  return Boolean(getAudioContextClass());
}

export async function unlockAudioContext(): Promise<AudioContext | null> {
  const Ctor = getAudioContextClass();
  if (!Ctor) return null;

  try {
    if (!sharedAudioContext || sharedAudioContext.state === "closed") {
      sharedAudioContext = new Ctor();
    }
    if (sharedAudioContext.state === "suspended") {
      await sharedAudioContext.resume();
    }
    return sharedAudioContext;
  } catch {
    return null;
  }
}

function scheduleTone(
  ctx: AudioContext,
  options: {
    startOffset: number;
    duration: number;
    frequency: number;
    endFrequency?: number;
    type: OscillatorType;
    peakGain: number;
  },
) {
  const start = ctx.currentTime + options.startOffset;
  const end = start + options.duration;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = options.type;
  osc.frequency.setValueAtTime(options.frequency, start);
  if (options.endFrequency) {
    osc.frequency.exponentialRampToValueAtTime(options.endFrequency, end);
  }

  // Kısa zarf ile tıklama/patlama sesini önle
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(options.peakGain, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(end + 0.01);
}

export async function playCheckInSound(
  outcome: CheckInOutcomeCode,
  volume: SoundVolumeLevel,
): Promise<void> {
  if (
    typeof document !== "undefined" &&
    document.visibilityState === "hidden"
  ) {
    return;
  }

  const ctx = await unlockAudioContext();
  if (!ctx || ctx.state !== "running") return;

  const peak = VOLUME_GAIN_MAP[volume] ?? VOLUME_GAIN_MAP.medium;

  try {
    switch (outcome) {
      case "SUCCESS":
        // Kısa pozitif onay bip sesi (~150ms)
        scheduleTone(ctx, {
          startOffset: 0,
          duration: 0.15,
          frequency: 880,
          endFrequency: 1175,
          type: "sine",
          peakGain: peak,
        });
        break;

      case "ALREADY_CHECKED_IN":
        // İki kısa özdeş uyarı bip sesi
        scheduleTone(ctx, {
          startOffset: 0,
          duration: 0.075,
          frequency: 587,
          type: "triangle",
          peakGain: peak,
        });
        scheduleTone(ctx, {
          startOffset: 0.135,
          duration: 0.075,
          frequency: 587,
          type: "triangle",
          peakGain: peak,
        });
        break;

      case "INVALID_TICKET":
      case "CANCELLED_REGISTRATION":
        // Kısa kontrollü hata sesi
        scheduleTone(ctx, {
          startOffset: 0,
          duration: 0.18,
          frequency: 220,
          endFrequency: 185,
          type: "triangle",
          peakGain: peak * 0.95,
        });
        break;

      case "WRONG_EVENT":
        // Kısa tekil uyarı sesi
        scheduleTone(ctx, {
          startOffset: 0,
          duration: 0.14,
          frequency: 440,
          type: "triangle",
          peakGain: peak,
        });
        break;

      case "NETWORK_ERROR":
      case "UNAUTHORIZED":
      case "VALIDATION_ERROR":
        // Hafif nötr sistem uyarısı
        scheduleTone(ctx, {
          startOffset: 0,
          duration: 0.12,
          frequency: 330,
          type: "sine",
          peakGain: peak * 0.75,
        });
        break;
    }
  } catch {
    // Ses çalma hatası check-in akışını etkilememelidir
  }
}

export async function playTestSound(volume: SoundVolumeLevel): Promise<void> {
  await playCheckInSound("SUCCESS", volume);
}

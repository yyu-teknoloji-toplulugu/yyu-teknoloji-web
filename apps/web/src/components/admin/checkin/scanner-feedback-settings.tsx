"use client";

import { useEffect, useState } from "react";
import type { ScannerPreferences } from "@/hooks/use-scanner-preferences";
import { isVibrationSupported } from "@/lib/checkin/checkin-haptics";
import {
  isWebAudioSupported,
  playTestSound,
  unlockAudioContext,
  type SoundVolumeLevel,
} from "@/lib/checkin/checkin-sound-effects";

interface ScannerFeedbackSettingsProps {
  preferences: ScannerPreferences;
  onSoundEnabledChange: (enabled: boolean) => void;
  onVibrationEnabledChange: (enabled: boolean) => void;
  onVolumeChange: (volume: SoundVolumeLevel) => void;
}

const VOLUME_OPTIONS: { value: SoundVolumeLevel; label: string }[] = [
  { value: "low", label: "Düşük" },
  { value: "medium", label: "Orta" },
  { value: "high", label: "Yüksek" },
];

export function ScannerFeedbackSettings({
  preferences,
  onSoundEnabledChange,
  onVibrationEnabledChange,
  onVolumeChange,
}: ScannerFeedbackSettingsProps) {
  const [expanded, setExpanded] = useState(false);
  const [audioSupported, setAudioSupported] = useState(true);
  const [vibrationSupported, setVibrationSupported] = useState(false);

  useEffect(() => {
    setAudioSupported(isWebAudioSupported());
    setVibrationSupported(isVibrationSupported());
  }, []);

  const handleToggleSound = () => {
    const next = !preferences.soundEnabled;
    if (next) {
      void unlockAudioContext();
    }
    onSoundEnabledChange(next);
  };

  const handleTestSound = () => {
    void playTestSound(preferences.soundVolume);
  };

  return (
    <section className="rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex min-h-[40px] items-center gap-2 text-left text-sm font-semibold text-[#F5F9FF] transition-colors duration-150 hover:text-[#2DD4BF] focus-visible:outline-2 focus-visible:outline-[#2878FF]"
        >
          <svg
            className="h-4 w-4 text-[#A8B8CD]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>Tarama Ayarları</span>
        </button>

        {/* Hızlı Durum Düğmeleri */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSound}
            disabled={!audioSupported}
            aria-pressed={preferences.soundEnabled}
            aria-label={
              preferences.soundEnabled
                ? "Sesli bildirimleri kapat"
                : "Sesli bildirimleri aç"
            }
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#2878FF] disabled:cursor-not-allowed disabled:opacity-45 ${
              preferences.soundEnabled
                ? "border-[#2DD4BF]/60 bg-[#2DD4BF]/15 text-[#2DD4BF]"
                : "border-[#1B2B43] bg-[#081321] text-[#A8B8CD] hover:border-[#304968]"
            }`}
          >
            {preferences.soundEnabled ? (
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="22" x2="16" y1="9" y2="15" />
                <line x1="16" x2="22" y1="9" y2="15" />
              </svg>
            )}
            <span>Ses</span>
          </button>

          {vibrationSupported ? (
            <button
              type="button"
              onClick={() =>
                onVibrationEnabledChange(!preferences.vibrationEnabled)
              }
              aria-pressed={preferences.vibrationEnabled}
              aria-label={
                preferences.vibrationEnabled
                  ? "Titreşimi kapat"
                  : "Titreşimi aç"
              }
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#2878FF] ${
                preferences.vibrationEnabled
                  ? "border-[#2878FF]/60 bg-[#2878FF]/15 text-[#93C5FD]"
                  : "border-[#1B2B43] bg-[#081321] text-[#A8B8CD] hover:border-[#304968]"
              }`}
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m2 8 2 2-2 2 2 2-2 2" />
                <path d="m22 8-2 2 2 2-2 2 2 2" />
                <rect width="8" height="14" x="8" y="5" rx="1" />
              </svg>
              <span>Titreşim</span>
            </button>
          ) : null}
        </div>
      </div>

      {expanded ? (
        <div className="mt-3 space-y-3 border-t border-[#1B2B43] pt-3 transition-opacity duration-200">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#A8B8CD]">Ses Seviyesi</span>
            <div className="flex gap-1.5" role="group" aria-label="Ses seviyesini ayarla">
              {VOLUME_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onVolumeChange(opt.value)}
                  disabled={!audioSupported}
                  aria-pressed={preferences.soundVolume === opt.value}
                  className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-medium transition-colors duration-150 ${
                    preferences.soundVolume === opt.value
                      ? "border-[#2DD4BF]/60 bg-[#2DD4BF]/15 text-[#2DD4BF]"
                      : "border-[#1B2B43] bg-[#081321] text-[#A8B8CD] hover:border-[#304968]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-[#A8B8CD]">
              {!vibrationSupported
                ? "Bu cihazda titreşim desteği bulunmuyor."
                : "Ses ve titreşim tercihleri tarayıcıda saklanır."}
            </span>
            <button
              type="button"
              onClick={handleTestSound}
              disabled={!audioSupported}
              className="min-h-[38px] rounded-[10px] border border-[#304968] bg-[#112039] px-3 text-xs font-semibold text-[#F5F9FF] transition-colors duration-150 hover:border-[#2DD4BF] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Sesi Test Et
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icons";

interface EventCountdownProps {
  start: string;
}

export function EventCountdown({ start }: EventCountdownProps) {
  const [seconds, setSeconds] = useState<number | null>(null);

  useEffect(() => {
    const target = Date.parse(start);

    function update() {
      const remaining = Math.ceil((target - Date.now()) / 1000);
      setSeconds(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
      }
    }

    const timer = setInterval(update, 1000);
    update();

    return () => clearInterval(timer);
  }, [start]);

  if (seconds === null) {
    return (
      <div className="countdown-wrap">
        <span className="countdown-status">
          <Icon name="clock" size={15} />
          <span>Süre hesaplanıyor...</span>
        </span>
      </div>
    );
  }

  if (seconds <= 0) {
    return (
      <div className="countdown-wrap">
        <span className="countdown-status">
          <Icon name="clock" size={15} />
          <span>Başlangıç zamanı geçti</span>
        </span>
      </div>
    );
  }

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;
  const remainingSeconds = seconds % 60;

  return (
    <div
      className="countdown-wrap"
      aria-label={`Etkinliğe kalan süre: ${days} gün ${hours} saat ${minutes} dakika`}
    >
      <span className="countdown-label">
        <span className="eyebrow-pill__dot" aria-hidden="true" />
        <span>Etkinliğe kalan süre</span>
      </span>
      <div className="countdown-grid" aria-hidden="true">
        <div className="countdown-cell">
          <strong>{days}</strong>
          <span>Gün</span>
        </div>
        <div className="countdown-cell">
          <strong>{String(hours).padStart(2, "0")}</strong>
          <span>Saat</span>
        </div>
        <div className="countdown-cell">
          <strong>{String(minutes).padStart(2, "0")}</strong>
          <span>Dakika</span>
        </div>
        <div className="countdown-cell">
          <strong>{String(remainingSeconds).padStart(2, "0")}</strong>
          <span>Saniye</span>
        </div>
      </div>
    </div>
  );
}

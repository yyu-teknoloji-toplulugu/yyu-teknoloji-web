"use client";

import { useEffect, useState } from "react";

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
    return <span>Süre hesaplanıyor...</span>;
  }

  if (seconds <= 0) {
    return <span>Başlangıç zamanı geçti</span>;
  }

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;

  return (
    <span>
      {days} gün {hours} sa {minutes} dk {seconds % 60} sn
    </span>
  );
}

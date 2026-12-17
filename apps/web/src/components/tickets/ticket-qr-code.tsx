"use client";

import { useMemo } from "react";
import { generateValidatedQrMatrix } from "@/lib/tickets/qr-matrix";

interface TicketQRCodeProps {
  qrPayload?: string | null;
  eventId: string;
  sizePx?: number;
}

export function TicketQRCode({
  qrPayload,
  eventId,
  sizePx = 216,
}: TicketQRCodeProps) {
  const qrData = useMemo(
    () => generateValidatedQrMatrix(qrPayload, eventId),
    [qrPayload, eventId],
  );

  if (!qrData) {
    return (
      <div
        role="status"
        className="flex min-h-[160px] w-full max-w-[260px] items-center justify-center rounded-2xl border border-[#28364C] bg-[#060E1C] p-4 text-center text-xs text-[#B2C2D6]"
      >
        Bilet kodu şu anda görüntülenemiyor.
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center justify-center rounded-2xl bg-white p-3 shadow-md"
      aria-label="Etkinlik giriş QR kodu"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${qrData.width} ${qrData.height}`}
        width={sizePx}
        height={sizePx}
        shapeRendering="crispEdges"
        role="img"
        aria-label="QR Bilet Kodu"
        className="block h-auto max-w-full"
      >
        <rect width={qrData.width} height={qrData.height} fill="#FFFFFF" />
        {qrData.modules.map((row, y) =>
          row.map((dark, x) =>
            dark ? (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width={1}
                height={1}
                fill="#000000"
              />
            ) : null,
          ),
        )}
      </svg>
    </div>
  );
}

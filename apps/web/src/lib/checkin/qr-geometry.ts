export interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface QrSourceCrop {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export function calculateQrSourceCrop(options: {
  videoWidth: number;
  videoHeight: number;
  videoRect?: RectBox | null;
  targetRect?: RectBox | null;
  isMirrored?: boolean;
}): QrSourceCrop {
  const {
    videoWidth,
    videoHeight,
    videoRect,
    targetRect,
    isMirrored = false,
  } = options;

  if (videoWidth <= 0 || videoHeight <= 0) {
    return { sx: 0, sy: 0, sw: 0, sh: 0 };
  }

  // Fallback: element ölçümleri henüz hazır değilse merkez kare kırpımı kullan
  if (
    !videoRect ||
    !targetRect ||
    videoRect.width <= 0 ||
    videoRect.height <= 0 ||
    targetRect.width <= 0 ||
    targetRect.height <= 0
  ) {
    const size = Math.min(
      videoWidth,
      videoHeight,
      Math.max(160, Math.round(Math.min(videoWidth, videoHeight) * 0.68)),
    );
    return {
      sx: Math.max(0, Math.round((videoWidth - size) / 2)),
      sy: Math.max(0, Math.round((videoHeight - size) / 2)),
      sw: size,
      sh: size,
    };
  }

  // CSS object-fit: cover ve object-position: 50% 50% ölçeği
  const coverScale = Math.max(
    videoRect.width / videoWidth,
    videoRect.height / videoHeight,
  );
  const drawnWidth = videoWidth * coverScale;
  const drawnHeight = videoHeight * coverScale;
  const offsetX = (drawnWidth - videoRect.width) / 2;
  const offsetY = (drawnHeight - videoRect.height) / 2;

  const rawRelLeft = targetRect.left - videoRect.left;
  const relLeft = isMirrored
    ? videoRect.width - (rawRelLeft + targetRect.width)
    : rawRelLeft;
  const relTop = targetRect.top - videoRect.top;

  let sx = Math.round((relLeft + offsetX) / coverScale);
  let sy = Math.round((relTop + offsetY) / coverScale);
  let sw = Math.round(targetRect.width / coverScale);
  let sh = Math.round(targetRect.height / coverScale);

  // Kaynak video sınırlarına sıkıca sabitle (clamp)
  sx = Math.max(0, Math.min(videoWidth - 1, sx));
  sy = Math.max(0, Math.min(videoHeight - 1, sy));
  sw = Math.max(1, Math.min(videoWidth - sx, sw));
  sh = Math.max(1, Math.min(videoHeight - sy, sh));

  return { sx, sy, sw, sh };
}

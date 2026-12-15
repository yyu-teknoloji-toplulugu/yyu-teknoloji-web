"use client";

import Link from "next/link";
import type { MouseEvent, PointerEvent } from "react";
import { useCallback, useEffect, useRef } from "react";
import { microInteractionConfig } from "@/lib/motion/interaction-config";
import {
  useButtonRipple,
  useInteractionPreferences,
} from "@/lib/motion/use-interactions";

interface ButtonProps {
  children: React.ReactNode;
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  magnetic?: boolean;
  spotlight?: boolean;
  ripple?: boolean;
  disabled?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[var(--accent-primary)] text-[var(--text-primary)] hover:bg-[#3b88ff] shadow-[0_0_24px_rgba(40,123,255,0.35)]",
  secondary:
    "border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] hover:bg-[var(--surface-elevated)]",
  ghost: "text-[var(--text-secondary)] hover:text-[var(--accent-mint)]",
};

export function Button({
  children,
  href,
  variant = "primary",
  className = "",
  type = "button",
  onClick,
  magnetic = variant !== "ghost",
  spotlight = variant !== "ghost",
  ripple = variant !== "ghost",
  disabled = false,
}: ButtonProps) {
  const { reducedMotion, finePointer } = useInteractionPreferences();
  const visualRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const spotRef = useRef<HTMLSpanElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);

  const canMagnetic =
    microInteractionConfig.enabled &&
    microInteractionConfig.magneticButtons.enabled &&
    magnetic &&
    !reducedMotion &&
    finePointer &&
    !disabled;

  const canSpotlight =
    microInteractionConfig.enabled &&
    microInteractionConfig.spotlight.enabled &&
    spotlight &&
    !reducedMotion &&
    finePointer &&
    !disabled;

  const canRipple =
    microInteractionConfig.enabled &&
    microInteractionConfig.ripple.enabled &&
    ripple &&
    !reducedMotion &&
    !disabled;

  const { ripples, triggerRipple } = useButtonRipple(canRipple);

  const resetTransforms = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    rectRef.current = null;
    if (visualRef.current) {
      visualRef.current.style.setProperty("--mag-x", "0px");
      visualRef.current.style.setProperty("--mag-y", "0px");
    }
    if (textRef.current) {
      textRef.current.style.setProperty("--mag-tx", "0px");
      textRef.current.style.setProperty("--mag-ty", "0px");
    }
    if (spotRef.current) {
      spotRef.current.style.opacity = "0";
    }
  }, []);

  useEffect(() => {
    window.addEventListener("blur", resetTransforms);
    return () => {
      window.removeEventListener("blur", resetTransforms);
      resetTransforms();
    };
  }, [resetTransforms]);

  function handlePointerEnter(event: PointerEvent<HTMLElement>) {
    if (!canMagnetic && !canSpotlight) return;
    rectRef.current = event.currentTarget.getBoundingClientRect();
    if (canSpotlight && spotRef.current) {
      spotRef.current.style.opacity = "1";
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (!canMagnetic && !canSpotlight) return;
    const clientX = event.clientX;
    const clientY = event.clientY;
    const target = event.currentTarget;

    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = rectRef.current ?? target.getBoundingClientRect();
      rectRef.current = rect;
      if (rect.width === 0 || rect.height === 0) return;

      const relX = clientX - rect.left;
      const relY = clientY - rect.top;

      if (canSpotlight && spotRef.current) {
        spotRef.current.style.setProperty("--pointer-x", `${relX}px`);
        spotRef.current.style.setProperty("--pointer-y", `${relY}px`);
      }

      if (canMagnetic) {
        const normX = (relX / rect.width - 0.5) * 2;
        const normY = (relY / rect.height - 0.5) * 2;
        const { strengthX, strengthY, textStrength } =
          microInteractionConfig.magneticButtons;

        if (visualRef.current) {
          visualRef.current.style.setProperty(
            "--mag-x",
            `${(normX * strengthX).toFixed(2)}px`,
          );
          visualRef.current.style.setProperty(
            "--mag-y",
            `${(normY * strengthY).toFixed(2)}px`,
          );
        }
        if (textRef.current) {
          textRef.current.style.setProperty(
            "--mag-tx",
            `${(normX * textStrength).toFixed(2)}px`,
          );
          textRef.current.style.setProperty(
            "--mag-ty",
            `${(normY * textStrength).toFixed(2)}px`,
          );
        }
      }
    });
  }

  function handleClick(event: MouseEvent<HTMLElement>) {
    if (canRipple) {
      const rect = event.currentTarget.getBoundingClientRect();
      triggerRipple(rect, event.clientX, event.clientY);
    }
    if (onClick) {
      onClick();
    }
  }

  const outerClass = `group relative inline-flex min-h-[44px] items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] ${className}`;

  const innerContent = (
    <span
      ref={visualRef}
      style={{
        transform: "translate3d(var(--mag-x, 0px), var(--mag-y, 0px), 0)",
        transition: `transform ${microInteractionConfig.magneticButtons.returnDuration}ms cubic-bezier(0.22, 1, 0.36, 1)`,
      }}
      className={`relative inline-flex min-h-[44px] w-full items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold transition-colors duration-200 ${variantClasses[variant]}`}
    >
      {/* Spot Işık ve Tıklama Dalgası Katmanı (Dış focus halkasını kesmez) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
      >
        {canSpotlight && (
          <span
            ref={spotRef}
            style={{
              opacity: 0,
              background: `radial-gradient(circle at var(--pointer-x, 50%) var(--pointer-y, 50%), rgba(255,255,255,${microInteractionConfig.spotlight.intensity}), transparent 65%)`,
              transition: "opacity 200ms ease",
            }}
            className="absolute inset-0"
          />
        )}
        {ripples.map((item) => (
          <span
            key={item.id}
            style={{
              left: item.x,
              top: item.y,
              width: item.size,
              height: item.size,
              backgroundColor:
                variant === "primary"
                  ? "rgba(255,255,255,0.9)"
                  : "rgba(34,211,238,0.85)",
            }}
            className="yyu-button-ripple absolute rounded-full"
          />
        ))}
      </span>

      {/* İç Basma Ölçeği ve Metin Katmanı */}
      <span
        ref={textRef}
        style={{
          transform: "translate3d(var(--mag-tx, 0px), var(--mag-ty, 0px), 0)",
          transition:
            "transform 180ms cubic-bezier(0.22, 1, 0.36, 1), scale 140ms ease",
        }}
        className="relative z-10 inline-flex items-center gap-2 group-active:scale-[0.975]"
      >
        {children}
      </span>
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        data-motion-interactive="magnetic-ready"
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTransforms}
        onPointerCancel={resetTransforms}
        onBlur={resetTransforms}
        onClick={handleClick}
        className={outerClass}
      >
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      data-motion-interactive="magnetic-ready"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTransforms}
      onPointerCancel={resetTransforms}
      onBlur={resetTransforms}
      onClick={handleClick}
      className={`${outerClass} cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed`}
    >
      {innerContent}
    </button>
  );
}

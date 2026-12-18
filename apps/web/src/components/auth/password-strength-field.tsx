"use client";

import { useState } from "react";

export function evaluatePasswordStrength(password: string): {
  score: number;
  label: string;
  hasMinLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasDigit: boolean;
  isValid: boolean;
} {
  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  const score = [hasMinLength, hasUpper, hasLower, hasDigit, hasSymbol].filter(
    Boolean,
  ).length;

  let label = "Zayıf";
  if (score >= 5) label = "Çok Güçlü";
  else if (score >= 4) label = "Güçlü";
  else if (score >= 3) label = "Orta";

  return {
    score,
    label,
    hasMinLength,
    hasUpper,
    hasLower,
    hasDigit,
    isValid: hasMinLength && hasUpper && hasLower && hasDigit,
  };
}

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
}

export function AccessiblePasswordInput({
  id,
  label,
  value,
  onChange,
  autoComplete = "new-password",
  placeholder = "••••••••",
  required = true,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-[#B2C2D6]"
      >
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[44px] rounded-xl border border-[#28364C] bg-[#060E1C] pl-3.5 pr-20 text-base sm:text-sm text-[#F5F8FF] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Parolayı gizle" : "Parolayı göster"}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[#B2C2D6] transition hover:bg-[#13233D] hover:text-[#F5F8FF]"
        >
          {visible ? "Gizle" : "Göster"}
        </button>
      </div>
    </div>
  );
}

export function PasswordStrengthChecklist({ password }: { password: string }) {
  const status = evaluatePasswordStrength(password);
  const pct = Math.min(100, Math.round((status.score / 5) * 100));
  const barColor =
    status.score >= 4
      ? "bg-[#68F4CE]"
      : status.score >= 3
        ? "bg-[#38BDF8]"
        : "bg-amber-400";

  const rules = [
    { ok: status.hasMinLength, text: "En az 8 karakter" },
    { ok: status.hasUpper, text: "En az bir büyük harf (A-Z)" },
    { ok: status.hasLower, text: "En az bir küçük harf (a-z)" },
    { ok: status.hasDigit, text: "En az bir rakam (0-9)" },
  ];

  return (
    <div className="space-y-2 rounded-xl border border-[#28364C] bg-[#060E1C]/80 p-3.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#B2C2D6]">Parola Gücü</span>
        <span className="font-semibold text-[#F5F8FF]">{status.label}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1B2B43]">
        <div
          className={`h-full transition-all duration-200 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <ul className="grid grid-cols-1 gap-1 pt-1 text-[11px] sm:grid-cols-2">
        {rules.map((r) => (
          <li
            key={r.text}
            className={r.ok ? "text-[#68F4CE]" : "text-[#B2C2D6]/75"}
          >
            {r.ok ? "✓ " : "• "}
            {r.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

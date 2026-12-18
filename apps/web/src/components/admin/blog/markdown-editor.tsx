"use client";

import {
  useCallback,
  useDeferredValue,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/cn";
import { MarkdownPreview } from "./markdown-preview";
import { MarkdownToolbar, type MarkdownActionType } from "./markdown-toolbar";

export type EditorViewMode = "write" | "preview" | "split";

interface MarkdownEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  onShortcutSave?: () => void;
}

export function MarkdownEditor({
  value,
  onChange,
  onShortcutSave,
}: MarkdownEditorProps) {
  const [mode, setMode] = useState<EditorViewMode>("write");
  const deferredPreviewValue = useDeferredValue(value);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const applyFormat = useCallback(
    (action: MarkdownActionType) => {
      const el = textareaRef.current;
      if (!el) return;

      const start = el.selectionStart;
      const end = el.selectionEnd;
      const selected = value.slice(start, end);

      let replacement = "";
      let cursorOffsetStart = 0;
      let cursorOffsetEnd = 0;

      switch (action) {
        case "bold": {
          const inner = selected || "kalın metin";
          replacement = `**${inner}**`;
          cursorOffsetStart = 2;
          cursorOffsetEnd = 2 + inner.length;
          break;
        }
        case "italic": {
          const inner = selected || "italik metin";
          replacement = `*${inner}*`;
          cursorOffsetStart = 1;
          cursorOffsetEnd = 1 + inner.length;
          break;
        }
        case "strike": {
          const inner = selected || "üstü çizili";
          replacement = `~~${inner}~~`;
          cursorOffsetStart = 2;
          cursorOffsetEnd = 2 + inner.length;
          break;
        }
        case "h1":
        case "h2":
        case "h3": {
          const prefix =
            action === "h1" ? "# " : action === "h2" ? "## " : "### ";
          const inner = selected || "Başlık";
          replacement = `${prefix}${inner}`;
          cursorOffsetStart = prefix.length;
          cursorOffsetEnd = prefix.length + inner.length;
          break;
        }
        case "ul": {
          const inner = selected || "Liste öğesi";
          replacement = `- ${inner}`;
          cursorOffsetStart = 2;
          cursorOffsetEnd = 2 + inner.length;
          break;
        }
        case "ol": {
          const inner = selected || "Liste öğesi";
          replacement = `1. ${inner}`;
          cursorOffsetStart = 3;
          cursorOffsetEnd = 3 + inner.length;
          break;
        }
        case "quote": {
          const inner = selected || "Alıntı metni";
          replacement = `> ${inner}`;
          cursorOffsetStart = 2;
          cursorOffsetEnd = 2 + inner.length;
          break;
        }
        case "code": {
          const inner = selected || "kod";
          replacement = `\`${inner}\``;
          cursorOffsetStart = 1;
          cursorOffsetEnd = 1 + inner.length;
          break;
        }
        case "codeblock": {
          const inner = selected || "// kodunuzu buraya yazın";
          replacement = `\n\`\`\`typescript\n${inner}\n\`\`\`\n`;
          cursorOffsetStart = 15;
          cursorOffsetEnd = 15 + inner.length;
          break;
        }
        case "link": {
          const inner = selected || "bağlantı metni";
          replacement = `[${inner}](https://)`;
          cursorOffsetStart = inner.length + 3;
          cursorOffsetEnd = inner.length + 11;
          break;
        }
        case "image": {
          const inner = selected || "görsel açıklaması";
          replacement = `![${inner}](https://)`;
          cursorOffsetStart = inner.length + 4;
          cursorOffsetEnd = inner.length + 12;
          break;
        }
        case "hr": {
          replacement = `\n---\n`;
          cursorOffsetStart = replacement.length;
          cursorOffsetEnd = replacement.length;
          break;
        }
      }

      const nextValue =
        value.slice(0, start) + replacement + value.slice(end);
      onChange(nextValue);

      window.requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(
          start + cursorOffsetStart,
          start + cursorOffsetEnd,
        );
      });
    },
    [value, onChange],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const isMod = event.ctrlKey || event.metaKey;
    if (!isMod) return;

    const key = event.key.toLowerCase();
    if (key === "b") {
      event.preventDefault();
      applyFormat("bold");
    } else if (key === "i") {
      event.preventDefault();
      applyFormat("italic");
    } else if (key === "k") {
      event.preventDefault();
      applyFormat("link");
    } else if (key === "s" && onShortcutSave) {
      event.preventDefault();
      onShortcutSave();
    }
  };

  return (
    <div className="overflow-hidden rounded-[14px] border border-[#1B2B43] bg-[#0D192B]">
      {/* Mod Seçici Üst Çubuk */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1B2B43] bg-[#091321] px-3 py-2">
        <div
          role="tablist"
          aria-label="Editör görünüm modu"
          className="inline-flex items-center gap-1 rounded-lg border border-[#1B2B43] bg-[#081321] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "write"}
            onClick={() => setMode("write")}
            className={cn(
              "rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150",
              mode === "write"
                ? "bg-[#2878FF] text-white"
                : "text-[#A8B8CD] hover:text-[#F5F9FF]",
            )}
          >
            Yaz
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "preview"}
            onClick={() => setMode("preview")}
            className={cn(
              "rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150",
              mode === "preview"
                ? "bg-[#2878FF] text-white"
                : "text-[#A8B8CD] hover:text-[#F5F9FF]",
            )}
          >
            Önizleme
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "split"}
            onClick={() => setMode("split")}
            className={cn(
              "hidden rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150 md:inline-flex",
              mode === "split"
                ? "bg-[#2878FF] text-white"
                : "text-[#A8B8CD] hover:text-[#F5F9FF]",
            )}
          >
            Bölünmüş Görünüm
          </button>
        </div>

        <span className="text-[11px] text-[#A8B8CD]">
          Markdown formatı · Güvenli önizleme
        </span>
      </div>

      {mode !== "preview" ? <MarkdownToolbar onAction={applyFormat} /> : null}

      <div
        className={cn(
          "grid",
          mode === "split" ? "md:grid-cols-2 md:divide-x md:divide-[#1B2B43]" : "grid-cols-1",
        )}
      >
        {mode !== "preview" ? (
          <div className="min-w-0">
            <label htmlFor="markdown-content-editor" className="sr-only">
              Markdown içerik alanı
            </label>
            <textarea
              id="markdown-content-editor"
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Teknik yazınızı Markdown formatında buraya yazın..."
              rows={18}
              className="min-h-[420px] w-full resize-y bg-[#081321] p-4 font-mono text-sm leading-relaxed text-[#F5F9FF] placeholder:text-[#64748B] focus:outline-none"
            />
          </div>
        ) : null}

        {mode !== "write" ? (
          <div className="min-h-[420px] min-w-0 overflow-y-auto bg-[#0D192B] p-5">
            <MarkdownPreview content={deferredPreviewValue} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

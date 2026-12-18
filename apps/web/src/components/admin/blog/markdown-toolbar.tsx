"use client";

export type MarkdownActionType =
  | "bold"
  | "italic"
  | "strike"
  | "h1"
  | "h2"
  | "h3"
  | "ul"
  | "ol"
  | "quote"
  | "code"
  | "codeblock"
  | "link"
  | "image"
  | "hr";

const TOOLBAR_ITEMS: {
  action: MarkdownActionType;
  label: string;
  shortLabel: string;
}[] = [
  { action: "bold", label: "Kalın (Ctrl/Cmd + B)", shortLabel: "B" },
  { action: "italic", label: "İtalik (Ctrl/Cmd + I)", shortLabel: "I" },
  { action: "strike", label: "Üstü Çizili", shortLabel: "S" },
  { action: "h1", label: "Başlık 1", shortLabel: "H1" },
  { action: "h2", label: "Başlık 2", shortLabel: "H2" },
  { action: "h3", label: "Başlık 3", shortLabel: "H3" },
  { action: "ul", label: "Madde İşaretli Liste", shortLabel: "• Liste" },
  { action: "ol", label: "Numaralı Liste", shortLabel: "1. Liste" },
  { action: "quote", label: "Alıntı", shortLabel: "❝" },
  { action: "code", label: "Satır İçi Kod", shortLabel: "</>" },
  { action: "codeblock", label: "Kod Bloğu", shortLabel: "{ }" },
  { action: "link", label: "Bağlantı Ekle (Ctrl/Cmd + K)", shortLabel: "Bağlantı" },
  { action: "image", label: "Görsel Bağlantısı Ekle", shortLabel: "Görsel" },
  { action: "hr", label: "Yatay Ayırıcı", shortLabel: "—" },
];

export function MarkdownToolbar({
  onAction,
}: {
  onAction: (action: MarkdownActionType) => void;
}) {
  return (
    <div
      role="toolbar"
      aria-label="Markdown biçimlendirme araç çubuğu"
      className="flex items-center gap-1 overflow-x-auto border-b border-[#1B2B43] bg-[#081321] px-2.5 py-2"
    >
      {TOOLBAR_ITEMS.map((item) => (
        <button
          key={item.action}
          type="button"
          onClick={() => onAction(item.action)}
          title={item.label}
          aria-label={item.label}
          className="shrink-0 rounded-md border border-transparent px-2 py-1 font-mono text-xs font-medium text-[#A8B8CD] transition-colors duration-[120ms] hover:border-[#304968] hover:bg-[#112039] hover:text-[#F5F9FF] focus-visible:outline-2 focus-visible:outline-[#2878FF]"
        >
          {item.shortLabel}
        </button>
      ))}
    </div>
  );
}

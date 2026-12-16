"use client";

import { memo, type ReactNode } from "react";

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function renderInlineTokens(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern =
    /(!\[([^\]]*)\]\(([^)\s]+)\))|(\[([^\]]+)\]\(([^)\s]+)\))|(`([^`]+)`)|(\*\*([^*]+)\*\*)|(~~([^~]+)~~)|(\*([^*]+)\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIndex = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const key = `${keyPrefix}-${tokenIndex++}`;

    if (match[1]) {
      const alt = match[2] || "Görsel";
      const src = match[3];
      if (isSafeHttpUrl(src)) {
        nodes.push(
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={key}
            src={src}
            alt={alt}
            loading="lazy"
            className="my-4 max-h-96 max-w-full rounded-xl border border-[#1B2B43] object-cover"
          />,
        );
      } else {
        nodes.push(
          <span key={key} className="font-mono text-xs text-[#FCA5A5]">
            [Güvenli olmayan görsel bağlantısı engellendi]
          </span>,
        );
      }
    } else if (match[4]) {
      const label = match[5];
      const href = match[6];
      if (isSafeHttpUrl(href)) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="font-medium text-[#22D3EE] underline decoration-[#22D3EE]/50 underline-offset-4 hover:text-[#2DD4BF]"
          >
            {label}
          </a>,
        );
      } else {
        nodes.push(
          <span key={key} className="text-[#A8B8CD]">
            {label}
          </span>,
        );
      }
    } else if (match[7]) {
      nodes.push(
        <code
          key={key}
          className="rounded border border-[#1B2B43] bg-[#081321] px-1.5 py-0.5 font-mono text-[13px] text-[#2DD4BF]"
        >
          {match[8]}
        </code>,
      );
    } else if (match[9]) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#F5F9FF]">
          {match[10]}
        </strong>,
      );
    } else if (match[11]) {
      nodes.push(
        <del key={key} className="text-[#A8B8CD]/75 line-through">
          {match[12]}
        </del>,
      );
    } else if (match[13]) {
      nodes.push(
        <em key={key} className="italic text-[#E2E8F0]">
          {match[14]}
        </em>,
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export const MarkdownPreview = memo(function MarkdownPreview({
  content,
}: {
  content: string;
}) {
  const trimmed = content.trim();
  if (!trimmed) {
    return (
      <p className="text-sm italic text-[#A8B8CD]">
        Önizlenecek içerik henüz yazılmadı.
      </p>
    );
  }

  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Kod bloğu
    if (line.trimStart().startsWith("```")) {
      const lang = line.trimStart().slice(3).trim() || "metin";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <div
          key={`code-${i}`}
          className="my-4 overflow-hidden rounded-xl border border-[#1B2B43] bg-[#050A13]"
        >
          <div className="flex items-center justify-between border-b border-[#1B2B43] bg-[#081321] px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-wider text-[#2DD4BF]">
            <span>{lang}</span>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-[#E2E8F0]">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>,
      );
      continue;
    }

    // Yatay ayırıcı
    if (/^(\*\*\*|---|___)\s*$/.test(line.trim())) {
      blocks.push(<hr key={`hr-${i}`} className="my-6 border-[#1B2B43]" />);
      i++;
      continue;
    }

    // Başlıklar
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      if (level === 1) {
        blocks.push(
          <h1
            key={`h1-${i}`}
            className="mt-6 mb-3 font-display text-2xl font-bold tracking-tight text-[#F5F9FF] first:mt-0 sm:text-3xl"
          >
            {renderInlineTokens(text, `h1-${i}`)}
          </h1>,
        );
      } else if (level === 2) {
        blocks.push(
          <h2
            key={`h2-${i}`}
            className="mt-6 mb-2.5 font-display text-xl font-bold tracking-tight text-[#F5F9FF] sm:text-2xl"
          >
            {renderInlineTokens(text, `h2-${i}`)}
          </h2>,
        );
      } else {
        blocks.push(
          <h3
            key={`h3-${i}`}
            className="mt-5 mb-2 font-display text-lg font-semibold text-[#F5F9FF]"
          >
            {renderInlineTokens(text, `h3-${i}`)}
          </h3>,
        );
      }
      i++;
      continue;
    }

    // Alıntı (Blockquote)
    if (line.trimStart().startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trimStart().startsWith("> ")) {
        quoteLines.push(lines[i].trimStart().slice(2));
        i++;
      }
      blocks.push(
        <blockquote
          key={`quote-${i}`}
          className="my-4 border-l-2 border-[#2DD4BF] bg-[#081321]/70 px-4 py-2.5 text-sm italic leading-relaxed text-[#B7C5D8]"
        >
          {renderInlineTokens(quoteLines.join(" "), `quote-${i}`)}
        </blockquote>,
      );
      continue;
    }

    // Sırasız liste
    if (/^[-*]\s+/.test(line.trimStart())) {
      const listItems: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trimStart())) {
        listItems.push(lines[i].trimStart().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="my-3 list-disc space-y-1.5 pl-6 text-sm leading-relaxed text-[#D0DCEB]"
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineTokens(item, `ul-${i}-${idx}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Sıralı liste
    if (/^\d+\.\s+/.test(line.trimStart())) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trimStart())) {
        listItems.push(lines[i].trimStart().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="my-3 list-decimal space-y-1.5 pl-6 text-sm leading-relaxed text-[#D0DCEB]"
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineTokens(item, `ol-${i}-${idx}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Boş satır
    if (!line.trim()) {
      i++;
      continue;
    }

    // Paragraf
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trimStart().startsWith("```") &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !lines[i].trimStart().startsWith("> ") &&
      !/^[-*]\s+/.test(lines[i].trimStart()) &&
      !/^\d+\.\s+/.test(lines[i].trimStart()) &&
      !/^(\*\*\*|---|___)\s*$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }

    blocks.push(
      <p
        key={`p-${i}`}
        className="my-3 text-[15px] leading-7 text-[#D0DCEB]"
      >
        {renderInlineTokens(paraLines.join(" "), `p-${i}`)}
      </p>,
    );
  }

  return <div className="min-w-0 break-words">{blocks}</div>;
});

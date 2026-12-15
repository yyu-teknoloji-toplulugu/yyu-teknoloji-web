import type { InlineToken, MarkdownBlock } from "@/lib/utils/markdown";

interface MarkdownContentProps {
  blocks: MarkdownBlock[];
}

function renderInlineTokens(tokens: InlineToken[]) {
  return tokens.map((token, index) => {
    switch (token.type) {
      case "strong":
        return <strong key={index}>{token.value}</strong>;
      case "em":
        return <em key={index}>{token.value}</em>;
      case "code":
        return (
          <code key={index} className="blog-inline-code">
            {token.value}
          </code>
        );
      case "link": {
        const isExternal =
          token.href.startsWith("http://") || token.href.startsWith("https://");
        return (
          <a
            key={index}
            href={token.href}
            className="blog-prose-link"
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
          >
            {token.label}
          </a>
        );
      }
      case "text":
      default:
        return <span key={index}>{token.value}</span>;
    }
  });
}

export function MarkdownContent({ blocks }: MarkdownContentProps) {
  return (
    <div className="blog-prose">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          if (block.level === 2) {
            return (
              <h2 key={block.id} id={block.id}>
                {block.text}
              </h2>
            );
          }
          return (
            <h3 key={block.id} id={block.id}>
              {block.text}
            </h3>
          );
        }

        if (block.type === "code") {
          return (
            <div key={index} className="blog-code-block">
              <div className="blog-code-header">{block.language}</div>
              <pre>
                <code>{block.code}</code>
              </pre>
            </div>
          );
        }

        if (block.type === "blockquote") {
          return (
            <blockquote key={index}>
              <p>{renderInlineTokens(block.tokens)}</p>
            </blockquote>
          );
        }

        if (block.type === "list") {
          const ListTag = block.ordered ? "ol" : "ul";
          return (
            <ListTag key={index}>
              {block.items.map((itemTokens, itemIndex) => (
                <li key={itemIndex}>{renderInlineTokens(itemTokens)}</li>
              ))}
            </ListTag>
          );
        }

        return <p key={index}>{renderInlineTokens(block.tokens)}</p>;
      })}
    </div>
  );
}

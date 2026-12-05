// placeholder: Lane A restyles
import type { ReactNode } from "react";

const URL_PATTERN = /(https?:\/\/[^\s)]+)/g;

/** Plain text with https links made clickable (never HTML). */
function linkify(text: string): ReactNode[] {
  return text.split(URL_PATTERN).map((part, i) =>
    i % 2 === 1 ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline">
        {part}
      </a>
    ) : (
      part
    ),
  );
}

/** Lesson prose: blank-line paragraphs, "- " lines as lists. */
export function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}|\n(?=- )/).map((b) => b.trim()).filter(Boolean);
  const nodes: ReactNode[] = [];
  let items: string[] = [];
  const flush = () => {
    if (items.length === 0) return;
    nodes.push(
      <ul key={`ul-${nodes.length}`} className="list-disc pl-5">
        {items.map((item, i) => (
          <li key={i}>{linkify(item)}</li>
        ))}
      </ul>,
    );
    items = [];
  };
  for (const block of blocks) {
    const lines = block.split("\n");
    if (lines.every((l) => l.startsWith("- "))) {
      items.push(...lines.map((l) => l.slice(2)));
    } else {
      flush();
      nodes.push(
        <p key={`p-${nodes.length}`} className="whitespace-pre-line">
          {linkify(block)}
        </p>,
      );
    }
  }
  flush();
  return <div className="grid gap-2">{nodes}</div>;
}

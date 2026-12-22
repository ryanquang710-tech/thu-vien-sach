import { Fragment, type ReactNode } from "react";

// Hiển thị Markdown đơn giản cho bài tóm tắt sách:
// ## tiêu đề, ### tiêu đề nhỏ, - gạch đầu dòng, 1. đánh số, > trích dẫn, **đậm**, *nghiêng*.
// Không dùng HTML thô (dangerouslySetInnerHTML) nên nội dung luôn an toàn.

type Block =
  | { type: "h2" | "h3" | "p" | "quote"; text: string }
  | { type: "ul" | "ol"; items: string[] };

function parse(md: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join(" ") });
    para = [];
  };

  for (const raw of md.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    let m: RegExpMatchArray | null;

    if (!line) {
      flush();
    } else if ((m = line.match(/^#{3,6}\s+(.*)$/))) {
      flush();
      blocks.push({ type: "h3", text: m[1] });
    } else if ((m = line.match(/^#{1,2}\s+(.*)$/))) {
      flush();
      blocks.push({ type: "h2", text: m[1] });
    } else if ((m = line.match(/^[-*•]\s+(.*)$/)) || (m = line.match(/^\d+[.)]\s+(.*)$/))) {
      flush();
      const type = /^\d/.test(line) ? "ol" : "ul";
      const last = blocks[blocks.length - 1];
      if (last && last.type === type) last.items.push(m[1]);
      else blocks.push({ type, items: [m[1]] });
    } else if ((m = line.match(/^>\s?(.*)$/))) {
      flush();
      blocks.push({ type: "quote", text: m[1] });
    } else {
      para.push(line);
    }
  }
  flush();
  return blocks;
}

// **đậm** và *nghiêng* trong một dòng
function inline(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^\*[^*]+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export default function Markdown({ text }: { text: string }) {
  return (
    <div className="space-y-3 leading-relaxed text-stone-700">
      {parse(text).map((b, i) => {
        switch (b.type) {
          case "h2":
            return (
              <h3 key={i} className="pt-3 text-lg font-bold text-stone-900">
                {inline(b.text)}
              </h3>
            );
          case "h3":
            return (
              <h4 key={i} className="pt-2 font-semibold text-stone-900">
                {inline(b.text)}
              </h4>
            );
          case "quote":
            return (
              <blockquote key={i} className="border-l-4 border-orange-300 pl-4 text-stone-600 italic">
                {inline(b.text)}
              </blockquote>
            );
          case "ul":
          case "ol": {
            const List = b.type;
            return (
              <List
                key={i}
                className={`space-y-1.5 pl-5 ${b.type === "ul" ? "list-disc marker:text-orange-500" : "list-decimal marker:font-semibold marker:text-orange-600"}`}
              >
                {b.items.map((item, j) => (
                  <li key={j}>{inline(item)}</li>
                ))}
              </List>
            );
          }
          default:
            return <p key={i}>{inline(b.text)}</p>;
        }
      })}
    </div>
  );
}

import { Suspense } from "react";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import { getBook } from "@/lib/books";
import { getChapterBlocks, getChapterList, type Block, type Run } from "@/lib/content";
import { blockId, normalizeText } from "@/lib/text";
import Reader from "./Reader";

export const metadata = { title: "Đọc sách | Thư Viện Sách" };

type Params = PageProps<"/sach/[id]/doc/[chuong]">["params"];

export default function ReadPage({ params }: PageProps<"/sach/[id]/doc/[chuong]">) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-6">
      <Suspense fallback={<p className="py-20 text-center text-stone-500">Đang mở sách…</p>}>
        <Chapter params={params} />
      </Suspense>
    </section>
  );
}

async function Chapter({ params }: { params: Params }) {
  const { id: rawId, chuong } = await params;
  const id = decodeURIComponent(rawId);
  if (!/^\d{1,5}$/.test(chuong)) notFound();
  const n = Number(chuong);
  const [book, chapters, blocks] = await Promise.all([getBook(id), getChapterList(id), getChapterBlocks(id, n)]);
  if (!book || !blocks) notFound();

  // Nhiều file ebook lặp tên tác giả, tên sách, tên chương ở mấy dòng đầu mỗi chương -> ẩn đi
  const repeated = new Set([book.author, book.title, chapters[n - 1].title].map(normalizeText));
  const isRepeated = (b: Block, i: number) => i < 4 && b.t !== "img" && repeated.has(normalizeText(plainText(b.x)));

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Kho sách", href: "/sach" },
          { label: book.title, href: `/sach/${book.id}` },
          { label: `Phần ${n}/${chapters.length}` },
        ]}
      />
      <Reader key={n} book={{ id: book.id, title: book.title }} chapters={chapters} current={n}>
        <div className="space-y-[1em] leading-[1.8] break-words">
          {blocks.map((b, i) =>
            isRepeated(b, i) ? null : <BlockView key={i} block={b} index={i} bookId={book.id} chapter={n} />,
          )}
        </div>
      </Reader>
    </>
  );
}

// Mỗi khối mang một id riêng để mở lại đúng đoạn đang đọc dở
function BlockView({ block, index, bookId, chapter }: { block: Block; index: number; bookId: string; chapter: number }) {
  const common = { id: blockId(bookId, chapter, index), "data-block": index };
  const scroll = "scroll-mt-32";
  switch (block.t) {
    case "img":
      return (
        // eslint-disable-next-line @next/next/no-img-element -- hình lấy từ database, không biết trước kích thước
        <img {...common} src={`/sach/${bookId}/hinh/${block.n}`} alt="" loading="lazy" className={`${scroll} mx-auto max-h-[80vh]`} />
      );
    case "h":
      return (
        <h2 {...common} className={`${scroll} pt-[0.8em] text-[1.2em] leading-snug font-bold`}>
          {block.x.map(renderRun)}
        </h2>
      );
    case "q":
      return (
        <blockquote {...common} className={`${scroll} border-l-4 border-orange-300 pl-4`}>
          {block.x.map(renderRun)}
        </blockquote>
      );
    default:
      return (
        <p {...common} className={scroll}>
          {block.x.map(renderRun)}
        </p>
      );
  }
}

const plainText = (runs: Run[]) => runs.map((r) => (typeof r === "string" ? r : r[1])).join("");

function renderRun(run: Run, i: number) {
  if (typeof run === "string") return run;
  return run[0] === "i" ? <em key={i}>{run[1]}</em> : <strong key={i}>{run[1]}</strong>;
}

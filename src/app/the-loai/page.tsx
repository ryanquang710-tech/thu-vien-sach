import CategoryCard from "@/components/CategoryCard";
import { getBooks, type Book } from "@/lib/books";

export const metadata = { title: "Thể loại | Thư Viện Sách" };

export default async function CategoriesPage() {
  const books = await getBooks();

  // Gom sách theo thể loại
  const groups = new Map<string, Book[]>();
  for (const b of books) groups.set(b.category, [...(groups.get(b.category) ?? []), b]);
  const categories = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "vi"));

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold">Thể loại</h1>
      <p className="mt-1 text-stone-500">
        {categories.length} thể loại · {books.length} cuốn sách
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map(([name, list]) => (
          <CategoryCard key={name} name={name} books={list} />
        ))}
      </div>
    </section>
  );
}

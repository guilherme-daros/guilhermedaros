import type { Metadata } from "next";
import { postService } from "@/lib/services/postService";
import PostRow from "@/components/public/PostRow";
import type { PageSearchParams } from "@/types";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: PageSearchParams;
}): Promise<Metadata> {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  return {
    title: `Search${query ? ` "${query}"` : ""} — guilhermedaros.com.br`,
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: PageSearchParams;
}) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";

  const results = query ? await postService.searchPosts(query) : [];

  return (
    <section className="max-w-[960px] mx-auto px-6 pt-[100px] pb-20 max-[820px]:pt-[120px]">
      <header className="mb-8">
        <form
          className="flex gap-2 mb-4 max-[640px]:flex-col"
          action="/search"
          method="GET"
        >
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Search posts..."
            aria-label="Search posts"
            autoFocus
            className="font-mono text-sm text-foreground bg-background border border-border rounded-[var(--radius)] px-4 h-12 flex-1 outline-none transition-colors duration-200 focus:border-primary placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            className="font-mono text-[12px] font-normal leading-[18px] tracking-[1.92px] uppercase no-underline inline-flex items-center justify-center px-7 h-12 rounded-[var(--radius)] cursor-pointer transition-all duration-200 bg-primary text-white border border-primary hover:bg-[#e05e00] hover:border-[#e05e00]"
          >
            Search
          </button>
        </form>
        {query && (
          <p className="font-mono text-[12px] text-muted-foreground">
            {results.length} result{results.length !== 1 ? "s" : ""} for &ldquo;
            {query}&rdquo;
          </p>
        )}
      </header>

      {results.length > 0 ? (
        <div className="flex flex-col">
          {results.map((post) => (
            <PostRow key={post.id} post={post} />
          ))}
        </div>
      ) : query ? (
        <p className="font-mono text-sm text-muted-foreground py-8">
          No posts match your search. Try different keywords.
        </p>
      ) : null}
    </section>
  );
}

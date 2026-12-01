import Link from "next/link";
import type { Metadata } from "next";
import { postService } from "@/lib/services/postService";
import PostRow from "@/components/public/PostRow";
import type { PageSearchParams } from "@/types";

export const metadata: Metadata = {
  title: "Archive — guilhermedaros.com.br",
};

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: PageSearchParams;
}) {
  const { tag, page } = await searchParams;

  const tagFilter = typeof tag === "string" && tag.trim() ? tag : undefined;
  const parsedPage =
    typeof page === "string" ? Number.parseInt(page, 10) : 1;
  const requestedPage =
    Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const [{ posts, totalPosts, totalPages, currentPage }, tags] =
    await Promise.all([
      postService.getPaginatedPosts({
        tag: tagFilter,
        page: requestedPage,
        perPage: 15,
      }),
      postService.getDistinctTags(),
    ]);

  return (
    <section className="max-w-[960px] mx-auto px-6 pt-[80px] pb-20 max-[820px]:pt-[120px]">
      <header className="flex flex-col items-start text-left max-w-[640px]">
        <div className="inline-block font-mono text-[12px] tracking-[1.92px] uppercase text-primary border border-primary rounded-[var(--radius)] px-4 py-[6px] mb-8">
          {"// Archive"}
        </div>
        <h1 className="font-mono text-[42px] font-normal leading-[50px] tracking-[-1.2px] text-[var(--heading-color)] mb-6 max-[640px]:text-[26px] max-[640px]:leading-[32px]">
          The full collection
        </h1>
        <p className="text-muted-foreground">
          Complete list of technical articles, deep dives, and system reviews.
        </p>
      </header>

      <div className="flex items-center gap-2 flex-wrap mt-6 mb-4">
        <Link
          href="/archive"
          className={`font-mono text-[10px] tracking-[1.2px] uppercase no-underline border rounded-[var(--radius)] px-3 py-[5px] transition-colors duration-200 ${
            !tagFilter
              ? "text-primary border-primary"
              : "text-muted-foreground border-border hover:text-[var(--heading-color)] hover:border-primary/60"
          }`}
        >
          All
        </Link>
        {tags.map((t) => (
          <Link
            key={t}
            href={`/archive?${new URLSearchParams({ tag: t }).toString()}`}
            className={`font-mono text-[10px] tracking-[1.2px] uppercase no-underline border rounded-[var(--radius)] px-3 py-[5px] transition-colors duration-200 ${
              tagFilter === t
                ? "text-primary border-primary"
                : "text-muted-foreground border-border hover:text-[var(--heading-color)] hover:border-primary/60"
            }`}
          >
            {t}
          </Link>
        ))}
        <span className="font-mono text-[11px] text-muted-foreground ml-auto tracking-[0.5px] uppercase">
          {totalPosts} article{totalPosts !== 1 ? "s" : ""}
          {totalPages > 1 ? ` · page ${currentPage} of ${totalPages}` : ""}
        </span>
      </div>

      <div className="flex flex-col">
        {posts.map((post) => (
          <PostRow key={post.id} post={post} />
        ))}
      </div>

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-2 mt-8 pt-8 border-t border-border">
          {currentPage > 1 ? (
            <Link
              href={`/archive?${new URLSearchParams({
                ...(tagFilter ? { tag: tagFilter } : {}),
                page: (currentPage - 1).toString(),
              }).toString()}`}
              className="font-mono text-[11px] text-muted-foreground no-underline px-[14px] py-[6px] border border-border rounded-[var(--radius)] transition-colors duration-150 hover:text-[var(--heading-color)] hover:border-primary/60"
            >
              &larr; Prev
            </Link>
          ) : (
            <span className="font-mono text-[11px] text-muted-foreground px-[14px] py-[6px] border border-border rounded-[var(--radius)] opacity-30 pointer-events-none">
              &larr; Prev
            </span>
          )}

          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={`/archive?${new URLSearchParams({
                  ...(tagFilter ? { tag: tagFilter } : {}),
                  page: p.toString(),
                }).toString()}`}
                className={`font-mono text-[12px] no-underline w-8 h-8 flex items-center justify-center rounded-[var(--radius)] transition-colors duration-150 ${
                  p === currentPage
                    ? "text-primary bg-surface border border-primary"
                    : "text-muted-foreground hover:text-[var(--heading-color)] hover:bg-surface"
                }`}
              >
                {p}
              </Link>
            ))}
          </div>

          {currentPage < totalPages ? (
            <Link
              href={`/archive?${new URLSearchParams({
                ...(tagFilter ? { tag: tagFilter } : {}),
                page: (currentPage + 1).toString(),
              }).toString()}`}
              className="font-mono text-[11px] text-muted-foreground no-underline px-[14px] py-[6px] border border-border rounded-[var(--radius)] transition-colors duration-150 hover:text-[var(--heading-color)] hover:border-primary/60"
            >
              Next &rarr;
            </Link>
          ) : (
            <span className="font-mono text-[11px] text-muted-foreground px-[14px] py-[6px] border border-border rounded-[var(--radius)] opacity-30 pointer-events-none">
              Next &rarr;
            </span>
          )}
        </nav>
      )}
    </section>
  );
}

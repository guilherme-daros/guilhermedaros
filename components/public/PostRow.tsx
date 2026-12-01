import Link from "next/link";
import type { Post } from "@prisma/client";
import { formatPostDayTwoDigit, formatPostMonthShort } from "@/lib/format";

interface PostRowProps {
  post: Post;
}

/**
 * Shared post list row used by Archive and Search pages.
 */
export default function PostRow({ post }: PostRowProps) {
  return (
    <Link
      href={`/post/${post.slug}`}
      className="group flex items-center gap-8 py-6 border-b border-border no-underline transition-colors duration-150 first:border-t-0 hover:bg-surface hover:-mx-4 hover:px-4 hover:rounded-[var(--radius)] max-[640px]:gap-4"
    >
      <div className="shrink-0 w-12 text-center">
        <span className="block font-mono text-[10px] tracking-[1.2px] uppercase text-primary">
          {formatPostMonthShort(post.published_at)}
        </span>
        <span className="block font-mono text-[22px] font-medium text-[var(--heading-color)] leading-[1.2]">
          {formatPostDayTwoDigit(post.published_at)}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="font-mono text-[12px] tracking-[-0.24px] flex items-center gap-2 mb-1">
          <span className="text-foreground uppercase text-[10px] tracking-[1.2px]">
            <span className="text-primary">[</span> {post.tag}{" "}
            <span className="text-primary">]</span>
          </span>
          <span className="text-muted-foreground">&mdash;</span>
          <span className="text-muted-foreground">
            {post.read_time} min read
          </span>
        </div>
        <h3 className="font-mono text-[15px] font-medium tracking-[-0.02em] text-[var(--heading-color)] mb-0.5 truncate">
          {post.title}
        </h3>
        <p className="text-sm text-muted-foreground whitespace-nowrap overflow-hidden text-ellipsis max-[640px]:whitespace-normal">
          {post.excerpt}
        </p>
      </div>

      <div className="shrink-0 font-mono text-[16px] text-muted-foreground transition-all duration-200 group-hover:text-primary group-hover:translate-x-1">
        &rarr;
      </div>
    </Link>
  );
}

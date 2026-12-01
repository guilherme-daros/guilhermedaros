"use client";

import { useEffect, useRef } from "react";
import type { Post } from "@prisma/client";
import PostCard from "./PostCard";

export default function PostsGrid({ posts }: { posts: Post[] }) {
  const scrollTargetRef = useRef<number | null>(null);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  const handleScroll = (
    e: React.MouseEvent<HTMLButtonElement>,
    dir: number
  ) => {
    const track = e.currentTarget
      .closest(".posts-section")
      ?.querySelector<HTMLElement>(".posts-carousel-track");
    if (!track) return;

    const card = track.querySelector<HTMLElement>(".post-card");
    if (!card) return;

    const step = card.offsetWidth + 24;
    const maxScroll = track.scrollWidth - track.clientWidth;

    let baseScroll = track.scrollLeft;
    if (scrollTargetRef.current !== null) {
      baseScroll = scrollTargetRef.current;
    } else {
      baseScroll = Math.round(track.scrollLeft / step) * step;
    }

    const target = Math.max(0, Math.min(baseScroll + dir * step, maxScroll));
    scrollTargetRef.current = target;

    track.scrollTo({ left: target, behavior: "smooth" });

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      scrollTargetRef.current = null;
    }, 450);
  };

  return (
    <section className="posts-section py-12 max-w-[80rem] mx-auto px-6" id="posts">
      <div className="flex justify-between items-baseline mb-4">
        <h2 className="font-mono text-lg font-normal tracking-[-0.02em] text-neutral-950 dark:text-white">
          Latest Posts
        </h2>
        <div>
          {posts.length > 3 && (
            <div className="flex gap-2">
              <button
                type="button"
                className="font-mono text-xs text-muted-foreground bg-surface border border-border hover:border-zinc-400 dark:hover:border-zinc-700 hover:text-neutral-950 dark:hover:text-white rounded-[var(--radius)] w-8 h-8 flex items-center justify-center cursor-pointer transition-colors duration-150"
                onClick={(e) => handleScroll(e, -1)}
                aria-label="Previous"
              >
                &larr;
              </button>
              <button
                type="button"
                className="font-mono text-xs text-muted-foreground bg-surface border border-border hover:border-zinc-400 dark:hover:border-zinc-700 hover:text-neutral-950 dark:hover:text-white rounded-[var(--radius)] w-8 h-8 flex items-center justify-center cursor-pointer transition-colors duration-150"
                onClick={(e) => handleScroll(e, 1)}
                aria-label="Next"
              >
                &rarr;
              </button>
            </div>
          )}
        </div>
      </div>
      {posts.length > 3 ? (
        <div className="posts-carousel-track grid grid-flow-col auto-cols-[calc((100%-3rem)/3)] max-[1024px]:auto-cols-[calc((100%-1.5rem)/2)] max-[640px]:auto-cols-[100%] gap-6 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory scrollbar-hide">
          {posts.map((post) => (
            <div key={post.id} className="snap-start h-full">
              <PostCard post={post} />
            </div>
          ))}
        </div>
      ) : (
        <div
          className="grid grid-cols-3 gap-6 max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1"
          id="posts-grid"
        >
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}

import type { Metadata } from "next";
import { postService } from "@/lib/services/postService";
import Hero from "@/components/public/Hero";
import Metrics from "@/components/public/Metrics";
import Featured from "@/components/public/Featured";
import PostsGrid from "@/components/public/PostsGrid";
import Newsletter from "@/components/public/Newsletter";
import type { PageSearchParams } from "@/types";

export const metadata: Metadata = {
  title: "guilhermedaros.com.br",
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: PageSearchParams;
}) {
  const { tag } = await searchParams;
  const tagFilter = typeof tag === "string" ? tag : undefined;

  const [featured, posts, stats] = await Promise.all([
    postService.getFeaturedPost(),
    postService.getLatestPosts({ tag: tagFilter, limit: 10 }),
    postService.getBlogMetrics(),
  ]);

  return (
    <main>
      <Hero />
      <Metrics stats={stats} />
      {featured && <Featured post={featured} />}
      <PostsGrid posts={posts} />
      <Newsletter />
    </main>
  );
}

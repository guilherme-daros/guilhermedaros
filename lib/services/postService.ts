import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { sanitizePostHtml } from "@/lib/sanitize";
import type { BlogMetrics } from "@/types";

/**
 * Strips PostgreSQL tsquery operator characters so arbitrary user queries
 * (e.g. "C++", "next.js & react", "(test") never cause syntax errors.
 */
export function sanitizeTsQuery(rawQuery: string): string {
  const tokens = rawQuery
    .replace(/[^\p{L}\p{N}\s_-]+/gu, " ")
    .trim()
    .split(/\s+/)
    .map((token) => token.replace(/^[-_]+|[-_]+$/g, ""))
    .filter((token) => token.length > 0);

  return tokens.join(" | ");
}

export const postService = {
  async getAllPosts() {
    return prisma.post.findMany({
      orderBy: { published_at: "desc" },
    });
  },

  async getFeaturedPost() {
    return prisma.post.findFirst({
      where: { is_featured: true },
      orderBy: { id: "desc" },
    });
  },

  async getLatestPosts(options?: { tag?: string; limit?: number }) {
    return prisma.post.findMany({
      where: options?.tag ? { tag: options.tag } : undefined,
      orderBy: { published_at: "desc" },
      take: options?.limit ?? 10,
    });
  },

  async getBlogMetrics(): Promise<BlogMetrics> {
    const [agg, distinctTags] = await Promise.all([
      prisma.post.aggregate({
        _count: { _all: true },
        _sum: { reads: true },
        _avg: { read_time: true },
      }),
      prisma.post.findMany({
        select: { tag: true },
        distinct: ["tag"],
      }),
    ]);

    return {
      totalPosts: agg._count._all,
      totalReads: agg._sum.reads ?? 0,
      totalTopics: distinctTags.length,
      avgReadTime: Math.round(agg._avg.read_time ?? 0),
    };
  },

  async getPaginatedPosts(options: {
    tag?: string;
    page?: number;
    perPage?: number;
  }) {
    const perPage = options.perPage && options.perPage > 0 ? options.perPage : 15;
    const requestedPage =
      typeof options.page === "number" &&
      Number.isFinite(options.page) &&
      options.page >= 1
        ? Math.floor(options.page)
        : 1;

    const where = options.tag ? { tag: options.tag } : undefined;
    const totalPosts = await prisma.post.count({ where });
    const totalPages = Math.ceil(totalPosts / perPage);
    const currentPage =
      totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;

    const posts = await prisma.post.findMany({
      where,
      orderBy: { published_at: "desc" },
      skip: (currentPage - 1) * perPage,
      take: perPage,
    });

    return {
      posts,
      totalPosts,
      totalPages,
      currentPage,
    };
  },

  async getDistinctTags(): Promise<string[]> {
    const rows = await prisma.post.findMany({
      select: { tag: true },
      distinct: ["tag"],
      orderBy: { tag: "asc" },
    });
    return rows.map((row) => row.tag);
  },

  async getPostById(id: number) {
    return prisma.post.findUnique({
      where: { id },
    });
  },

  async getPostBySlug(slug: string) {
    return prisma.post.findUnique({
      where: { slug },
    });
  },

  async getPostNavigationAndRelated(post: { id: number; tag: string }) {
    const [prevPost, nextPost, related] = await Promise.all([
      prisma.post.findFirst({
        where: { id: { lt: post.id } },
        orderBy: { id: "desc" },
      }),
      prisma.post.findFirst({
        where: { id: { gt: post.id } },
        orderBy: { id: "asc" },
      }),
      prisma.post.findMany({
        where: { tag: post.tag, id: { not: post.id } },
        orderBy: { published_at: "desc" },
        take: 3,
      }),
    ]);

    return { prevPost, nextPost, related };
  },

  async searchPosts(rawQuery: string) {
    const searchQuery = sanitizeTsQuery(rawQuery);
    if (!searchQuery) {
      return [];
    }

    return prisma.post.findMany({
      where: {
        OR: [
          { title: { search: searchQuery } },
          { excerpt: { search: searchQuery } },
          { content: { search: searchQuery } },
        ],
      },
      orderBy: { published_at: "desc" },
    });
  },

  async getSitemapPosts() {
    return prisma.post.findMany({
      select: { slug: true, published_at: true },
      orderBy: { published_at: "desc" },
    });
  },

  async getDashboardPostSummary() {
    const [count, recent] = await Promise.all([
      prisma.post.count(),
      prisma.post.findMany({
        orderBy: { id: "desc" },
        take: 5,
      }),
    ]);

    return { count, recent };
  },

  async incrementPostReads(slug: string) {
    return prisma.post.updateMany({
      where: { slug },
      data: { reads: { increment: 1 } },
    });
  },

  async createPost(data: {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    tag: string;
    read_time: number;
    published_at: string | Date;
    is_featured: boolean;
  }) {
    const sanitizedContent = sanitizePostHtml(data.content);
    const createPayload: Prisma.PostCreateInput = {
      ...data,
      content: sanitizedContent,
      published_at: new Date(data.published_at),
      is_featured: data.is_featured,
      reads: 0,
      reads_trend: "up",
    };

    if (data.is_featured) {
      return prisma.$transaction(async (tx) => {
        await tx.post.updateMany({
          where: { is_featured: true },
          data: { is_featured: false },
        });
        return tx.post.create({ data: createPayload });
      });
    }

    return prisma.post.create({ data: createPayload });
  },

  async updatePost(
    id: number,
    data: {
      title?: string;
      slug?: string;
      excerpt?: string;
      content?: string;
      tag?: string;
      read_time?: number;
      published_at?: string | Date;
      is_featured?: boolean;
    }
  ) {
    const updateData: Prisma.PostUpdateInput = {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.slug !== undefined ? { slug: data.slug } : {}),
      ...(data.excerpt !== undefined ? { excerpt: data.excerpt } : {}),
      ...(data.content !== undefined
        ? { content: sanitizePostHtml(data.content) }
        : {}),
      ...(data.tag !== undefined ? { tag: data.tag } : {}),
      ...(data.read_time !== undefined ? { read_time: data.read_time } : {}),
      ...(data.published_at !== undefined
        ? { published_at: new Date(data.published_at) }
        : {}),
      ...(data.is_featured !== undefined
        ? { is_featured: data.is_featured }
        : {}),
    };

    if (data.is_featured) {
      return prisma.$transaction(async (tx) => {
        await tx.post.updateMany({
          where: { is_featured: true, id: { not: id } },
          data: { is_featured: false },
        });
        return tx.post.update({
          where: { id },
          data: updateData,
        });
      });
    }

    return prisma.post.update({
      where: { id },
      data: updateData,
    });
  },

  async deletePost(id: number) {
    return prisma.post.delete({
      where: { id },
    });
  },

  async featurePost(id: number) {
    return prisma.$transaction(async (tx) => {
      await tx.post.updateMany({
        where: { is_featured: true },
        data: { is_featured: false },
      });
      return tx.post.update({
        where: { id },
        data: { is_featured: true },
      });
    });
  },

  async setAllPostsNotFeatured() {
    return prisma.post.updateMany({
      where: { is_featured: true },
      data: { is_featured: false },
    });
  },
};

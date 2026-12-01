import { describe, it, expect, vi, beforeEach } from "vitest";
import { postService, sanitizeTsQuery } from "../postService";
import prisma from "@/lib/prisma";

const mockTxPost = {
  updateMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
};

vi.mock("@/lib/prisma", () => ({
  default: {
    post: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

describe("postService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(prisma.$transaction).mockImplementation(async (cb) => {
      if (typeof cb === "function") {
        return cb({ post: mockTxPost } as unknown as Parameters<typeof cb>[0]);
      }
      return [];
    });
  });

  it("sanitizeTsQuery strips tsquery operators safely", () => {
    expect(sanitizeTsQuery("C++ & next.js! (react)")).toBe(
      "C | next | js | react"
    );
    expect(sanitizeTsQuery("!!! &&& ()")).toBe("");
  });

  it("getAllPosts returns all posts ordered by published_at", async () => {
    const mockPosts = [{ id: 1 }];
    vi.mocked(prisma.post.findMany).mockResolvedValue(mockPosts as never);

    const result = await postService.getAllPosts();

    expect(result).toEqual(mockPosts);
    expect(prisma.post.findMany).toHaveBeenCalledWith({
      orderBy: { published_at: "desc" },
    });
  });

  it("getPostById returns a specific post", async () => {
    const mockPost = { id: 1 };
    vi.mocked(prisma.post.findUnique).mockResolvedValue(mockPost as never);

    const result = await postService.getPostById(1);

    expect(result).toEqual(mockPost);
    expect(prisma.post.findUnique).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });

  it("getPostBySlug returns a specific post by slug", async () => {
    const mockPost = { slug: "test" };
    vi.mocked(prisma.post.findUnique).mockResolvedValue(mockPost as never);

    const result = await postService.getPostBySlug("test");

    expect(result).toEqual(mockPost);
    expect(prisma.post.findUnique).toHaveBeenCalledWith({
      where: { slug: "test" },
    });
  });

  it("getBlogMetrics aggregates posts, reads, topics, and avg read time", async () => {
    vi.mocked(prisma.post.aggregate).mockResolvedValue({
      _count: { _all: 4 },
      _sum: { reads: 250 },
      _avg: { read_time: 5.6 },
    } as never);
    vi.mocked(prisma.post.findMany).mockResolvedValue([
      { tag: "architecture" },
      { tag: "product" },
    ] as never);

    const stats = await postService.getBlogMetrics();
    expect(stats).toEqual({
      totalPosts: 4,
      totalReads: 250,
      totalTopics: 2,
      avgReadTime: 6,
    });
  });

  it("getPaginatedPosts clamps invalid or out-of-range page numbers safely", async () => {
    vi.mocked(prisma.post.count).mockResolvedValue(20);
    vi.mocked(prisma.post.findMany).mockResolvedValue([] as never);

    const res = await postService.getPaginatedPosts({
      page: Number.NaN,
      perPage: 15,
    });

    expect(res.currentPage).toBe(1);
    expect(res.totalPages).toBe(2);
    expect(prisma.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0, take: 15 })
    );
  });

  it("searchPosts sanitizes punctuation and returns empty array for symbol-only queries", async () => {
    expect(await postService.searchPosts("+++ !!!")).toEqual([]);
    expect(prisma.post.findMany).not.toHaveBeenCalled();

    vi.mocked(prisma.post.findMany).mockResolvedValue([{ id: 1 }] as never);
    await postService.searchPosts("C++ & Rust!");
    expect(prisma.post.findMany).toHaveBeenCalledWith({
      where: {
        OR: [
          { title: { search: "C | Rust" } },
          { excerpt: { search: "C | Rust" } },
          { content: { search: "C | Rust" } },
        ],
      },
      orderBy: { published_at: "desc" },
    });
  });

  it("createPost sanitizes HTML and resets featured posts inside a transaction when featured", async () => {
    const mockData = {
      title: "Title",
      slug: "title",
      excerpt: "Exc",
      content: '<p>Safe</p><script>alert("xss")</script>',
      tag: "tag",
      read_time: 5,
      published_at: "2026-01-01",
      is_featured: true,
    };
    mockTxPost.updateMany.mockResolvedValue({ count: 1 });
    mockTxPost.create.mockResolvedValue({ id: 1 });

    await postService.createPost(mockData);

    expect(mockTxPost.updateMany).toHaveBeenCalledWith({
      where: { is_featured: true },
      data: { is_featured: false },
    });
    expect(mockTxPost.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        content: "<p>Safe</p>",
        is_featured: true,
      }),
    });
  });

  it("updatePost resets other featured posts inside a transaction when featured", async () => {
    mockTxPost.updateMany.mockResolvedValue({ count: 1 });
    mockTxPost.update.mockResolvedValue({ id: 1 });

    await postService.updatePost(1, { is_featured: true });

    expect(mockTxPost.updateMany).toHaveBeenCalledWith({
      where: { is_featured: true, id: { not: 1 } },
      data: { is_featured: false },
    });
    expect(mockTxPost.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { is_featured: true },
    });
  });

  it("deletePost deletes a post", async () => {
    vi.mocked(prisma.post.delete).mockResolvedValue({ id: 1 } as never);

    await postService.deletePost(1);

    expect(prisma.post.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });

  it("featurePost updates a post to be featured and resets others atomically", async () => {
    mockTxPost.updateMany.mockResolvedValue({ count: 1 });
    mockTxPost.update.mockResolvedValue({ id: 1 });

    await postService.featurePost(1);

    expect(mockTxPost.updateMany).toHaveBeenCalledWith({
      where: { is_featured: true },
      data: { is_featured: false },
    });
    expect(mockTxPost.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { is_featured: true },
    });
  });
});

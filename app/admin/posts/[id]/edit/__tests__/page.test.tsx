import type { Post } from "@prisma/client";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import EditPostPage from "../page";
import { postService } from "@/lib/services/postService";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";

vi.mock("@/lib/services/postService", () => ({
  postService: {
    getPostById: vi.fn(),
    getDistinctTags: vi.fn(),
  },
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: vi.fn().mockImplementation(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
  redirect: vi.fn().mockImplementation((url: string) => {
    throw new Error(`Redirected to ${url}`);
  }),
}));

vi.mock("@/components/admin/PostForm", () => ({
  default: ({ post, tags }: { post?: Post | null; tags: string[] }) => (
    <div data-testid="post-form">
      Post: {post?.title}
      Tags: {tags.join(", ")}
    </div>
  ),
}));

describe("EditPostPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "1", name: "admin", role: "admin" },
      expires: "",
    });
  });

  it("renders PostForm with existing post and tags", async () => {
    vi.mocked(postService.getPostById).mockResolvedValue({
      id: 1,
      title: "My Post",
      slug: "my-post",
      excerpt: "Exc",
      content: "",
      tag: "react",
      read_time: 5,
      reads: 0,
      reads_trend: "up",
      published_at: new Date(),
      is_featured: false,
    });
    vi.mocked(postService.getDistinctTags).mockResolvedValue([
      "react",
      "nextjs",
    ]);

    const PageContent = await EditPostPage({
      params: Promise.resolve({ id: "1" }),
    });
    render(PageContent);

    expect(screen.getByText("Edit Post")).toBeInTheDocument();
    expect(screen.getByTestId("post-form")).toBeInTheDocument();
    expect(screen.getByText(/Post: My Post/)).toBeInTheDocument();
    expect(screen.getByText(/Tags: react, nextjs/)).toBeInTheDocument();
    expect(postService.getPostById).toHaveBeenCalledWith(1);
  });

  it("calls notFound for non-numeric or missing post IDs", async () => {
    await expect(
      EditPostPage({ params: Promise.resolve({ id: "invalid" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalled();

    vi.mocked(postService.getPostById).mockResolvedValue(null);
    vi.mocked(postService.getDistinctTags).mockResolvedValue([]);

    await expect(
      EditPostPage({ params: Promise.resolve({ id: "999" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("redirects viewer away from EditPostPage", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "2", name: "viewer", role: "viewer" },
      expires: "",
    });

    await expect(
      EditPostPage({ params: Promise.resolve({ id: "1" }) })
    ).rejects.toThrow("Redirected to /admin/posts");
    expect(redirect).toHaveBeenCalledWith("/admin/posts");
  });
});

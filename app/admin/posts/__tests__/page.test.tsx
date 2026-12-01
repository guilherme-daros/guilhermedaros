import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import AdminPosts from "../page";
import { postService } from "@/lib/services/postService";
import { getServerSession } from "next-auth";

vi.mock("@/lib/services/postService", () => ({
  postService: {
    getAllPosts: vi.fn(),
  },
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    className,
  }: {
    children: ReactNode;
    href: string;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

const mockPosts = [
  {
    id: 1,
    title: "First Post",
    slug: "first-post",
    excerpt: "Excerpt 1",
    content: "",
    tag: "react",
    read_time: 5,
    published_at: new Date("2026-01-01T00:00:00Z"),
    reads: 100,
    reads_trend: "up",
    is_featured: true,
  },
  {
    id: 2,
    title: "Second Post",
    slug: "second-post",
    excerpt: "Excerpt 2",
    content: "",
    tag: "nextjs",
    read_time: 4,
    published_at: new Date("2026-01-02T00:00:00Z"),
    reads: 50,
    reads_trend: "up",
    is_featured: false,
  },
];

describe("AdminPosts Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "1", name: "admin", role: "admin" },
      expires: "",
    });
  });

  it("renders posts and write controls for admin", async () => {
    vi.mocked(postService.getAllPosts).mockResolvedValue(mockPosts);

    const PageContent = await AdminPosts();
    render(PageContent);

    expect(screen.getByText("+ New Post")).toHaveAttribute(
      "href",
      "/admin/posts/new"
    );

    expect(screen.getByText("First Post")).toBeInTheDocument();
    expect(screen.getByText("Second Post")).toBeInTheDocument();

    expect(screen.getByText("react")).toBeInTheDocument();
    expect(screen.getByText("nextjs")).toBeInTheDocument();

    expect(screen.getByText("Yes")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Feature" })).toBeInTheDocument();

    expect(screen.getAllByText("Edit").length).toBe(2);
    expect(screen.getAllByText("Del").length).toBe(2);
  });

  it("hides write controls for read-only viewer role", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "2", name: "viewer", role: "viewer" },
      expires: "",
    });
    vi.mocked(postService.getAllPosts).mockResolvedValue(mockPosts);

    const PageContent = await AdminPosts();
    render(PageContent);

    expect(screen.queryByText("+ New Post")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Feature" })
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Edit")).not.toBeInTheDocument();
    expect(screen.queryByText("Del")).not.toBeInTheDocument();
  });

  it("renders empty state when no posts", async () => {
    vi.mocked(postService.getAllPosts).mockResolvedValue([]);

    const PageContent = await AdminPosts();
    render(PageContent);

    expect(screen.getByText("No posts found.")).toBeInTheDocument();
  });
});

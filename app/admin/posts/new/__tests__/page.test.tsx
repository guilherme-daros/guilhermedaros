import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import NewPostPage from "../page";
import { postService } from "@/lib/services/postService";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

vi.mock("@/lib/services/postService", () => ({
  postService: {
    getDistinctTags: vi.fn(),
  },
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn().mockImplementation((url: string) => {
    throw new Error(`Redirected to ${url}`);
  }),
}));

vi.mock("@/components/admin/PostForm", () => ({
  default: ({ tags }: { tags: string[] }) => (
    <div data-testid="post-form">Tags: {tags.join(", ")}</div>
  ),
}));

describe("NewPostPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "1", name: "admin", role: "admin" },
      expires: "",
    });
  });

  it("renders PostForm with distinct tags for admin", async () => {
    vi.mocked(postService.getDistinctTags).mockResolvedValue([
      "react",
      "nextjs",
    ]);

    const PageContent = await NewPostPage();
    render(PageContent);

    expect(screen.getByText("New Post")).toBeInTheDocument();
    expect(screen.getByTestId("post-form")).toBeInTheDocument();
    expect(screen.getByText("Tags: react, nextjs")).toBeInTheDocument();
  });

  it("redirects viewer away from NewPostPage", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "2", name: "viewer", role: "viewer" },
      expires: "",
    });

    await expect(NewPostPage()).rejects.toThrow("Redirected to /admin/posts");
    expect(redirect).toHaveBeenCalledWith("/admin/posts");
  });
});

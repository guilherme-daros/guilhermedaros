import type { ReactNode } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Post } from "@prisma/client";
import PostForm from "../PostForm";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("@/app/actions/admin", () => ({
  createPost: vi.fn(),
  updatePost: vi.fn(),
}));

const mockPost: Post = {
  id: 1,
  title: "My First Post",
  slug: "my-first-post",
  content: "<p>Hello world</p>",
  excerpt: "A short intro",
  published_at: new Date("2026-01-01T00:00:00Z"),
  read_time: 5,
  reads: 42,
  reads_trend: "up",
  is_featured: true,
  tag: "react",
};

describe("PostForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders form for creating new post", () => {
    render(<PostForm tags={["react", "nextjs"]} />);

    expect(screen.getByLabelText("Title")).toHaveValue("");
    expect(screen.getByLabelText("Slug")).toHaveValue("");
    expect(
      screen.getByLabelText(/feature this post on the homepage/i)
    ).not.toBeChecked();
    expect(
      screen.getByRole("button", { name: "Create post" })
    ).toBeInTheDocument();
  });

  it("renders form with existing post data including featured flag", () => {
    render(<PostForm post={mockPost} tags={["react", "nextjs"]} />);

    expect(screen.getByLabelText("Title")).toHaveValue("My First Post");
    expect(screen.getByLabelText("Slug")).toHaveValue("my-first-post");
    expect(screen.getByLabelText("Excerpt")).toHaveValue("A short intro");
    expect(screen.getByLabelText("Content (HTML)")).toHaveValue(
      "<p>Hello world</p>"
    );
    expect(
      screen.getByLabelText(/feature this post on the homepage/i)
    ).toBeChecked();
    expect(
      screen.getByRole("button", { name: "Save changes" })
    ).toBeInTheDocument();
  });

  it("auto-generates slug from title when slug is untouched", () => {
    render(<PostForm tags={[]} />);

    const titleInput = screen.getByLabelText("Title");
    const slugInput = screen.getByLabelText("Slug");

    fireEvent.change(titleInput, { target: { value: "New Awesome Post!" } });

    expect(slugInput).toHaveValue("new-awesome-post");
  });

  it("does not auto-generate slug from title after slug is manually edited", () => {
    render(<PostForm tags={[]} />);

    const titleInput = screen.getByLabelText("Title");
    const slugInput = screen.getByLabelText("Slug");

    fireEvent.focus(slugInput);
    fireEvent.change(slugInput, { target: { value: "custom-slug" } });

    fireEvent.change(titleInput, { target: { value: "New Awesome Post!" } });

    expect(slugInput).toHaveValue("custom-slug");
  });

  it("does not auto-generate slug for existing post", () => {
    render(<PostForm post={mockPost} tags={[]} />);

    const titleInput = screen.getByLabelText("Title");
    const slugInput = screen.getByLabelText("Slug");

    fireEvent.change(titleInput, { target: { value: "Updated Title" } });

    expect(slugInput).toHaveValue("my-first-post");
  });
});

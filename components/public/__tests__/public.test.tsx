import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Hero from "../Hero";
import Metrics from "../Metrics";
import PostRow from "../PostRow";
import BackToTop from "../BackToTop";

describe("Public Components", () => {
  describe("Hero", () => {
    it("renders product and software engineering hero content", () => {
      render(<Hero />);
      expect(
        screen.getByRole("heading", { name: /engineering products that scale/i })
      ).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /read latest/i })).toHaveAttribute(
        "href",
        "#posts"
      );
      expect(screen.getByRole("link", { name: /subscribe/i })).toHaveAttribute(
        "href",
        "#newsletter"
      );
    });
  });

  describe("Metrics", () => {
    it("renders dynamic blog metrics", () => {
      render(
        <Metrics
          stats={{
            totalPosts: 12,
            totalReads: 1450,
            totalTopics: 4,
            avgReadTime: 6,
          }}
        />
      );
      expect(screen.getByText("PUBLISHED")).toBeInTheDocument();
      expect(screen.getByText("12")).toBeInTheDocument();
      expect(screen.getByText("TOTAL READS")).toBeInTheDocument();
      expect(screen.getByText(/1,450/)).toBeInTheDocument();
      expect(screen.getByText("TOPICS")).toBeInTheDocument();
      expect(screen.getByText("AVG READ TIME")).toBeInTheDocument();
    });
  });

  describe("PostRow", () => {
    it("renders shared post list row cleanly", () => {
      render(
        <PostRow
          post={{
            id: 1,
            title: "Clean Service Layers",
            slug: "clean-service-layers",
            excerpt: "How to isolate Prisma inside services.",
            content: "",
            tag: "architecture",
            read_time: 7,
            reads: 99,
            reads_trend: "up",
            published_at: new Date("2026-10-10T00:00:00Z"),
            is_featured: false,
          }}
        />
      );

      expect(screen.getByText("Clean Service Layers")).toBeInTheDocument();
      expect(screen.getByText("7 min read")).toBeInTheDocument();
      expect(screen.getByRole("link")).toHaveAttribute(
        "href",
        "/post/clean-service-layers"
      );
    });
  });

  describe("BackToTop", () => {
    it("is not visible initially", () => {
      const { container } = render(<BackToTop />);
      expect(container.firstChild).toBeNull();
    });

    it("becomes visible after scrolling down", () => {
      render(<BackToTop />);

      fireEvent.scroll(window, { target: { scrollY: 500 } });

      const button = screen.getByRole("button", { name: /back to top/i });
      expect(button).toBeInTheDocument();
    });

    it("scrolls to top on click", () => {
      window.scrollTo = vi.fn();
      render(<BackToTop />);

      fireEvent.scroll(window, { target: { scrollY: 500 } });

      const button = screen.getByRole("button", { name: /back to top/i });
      fireEvent.click(button);

      expect(window.scrollTo).toHaveBeenCalledWith({
        top: 0,
        behavior: "smooth",
      });
    });
  });
});

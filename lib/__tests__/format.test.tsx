import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import {
  formatNumber,
  formatPostDate,
  formatPostDayTwoDigit,
  formatPostMonthShort,
} from "../format";
import PostCard from "@/components/public/PostCard";

describe("format utilities", () => {
  it("formats UTC midnight dates deterministically without local timezone rollback", () => {
    const utcMidnight = "2026-01-01T00:00:00.000Z";
    expect(formatPostDate(utcMidnight)).toBe("Jan 01, 2026");
    expect(formatPostMonthShort(utcMidnight)).toBe("Jan");
    expect(formatPostDayTwoDigit(utcMidnight)).toBe("01");
  });

  it("formats numbers deterministically using en-US separators", () => {
    expect(formatNumber(1450)).toBe("1,450");
    expect(formatNumber(0)).toBe("0");
  });

  it("renders PostCard with deterministic date string matching SSR output", () => {
    render(
      <PostCard
        post={{
          id: 3,
          title: "PostgreSQL Full-Text Search Pitfalls",
          slug: "postgresql-fts-pitfalls-production",
          excerpt: "Avoid tsquery crashes.",
          content: "",
          tag: "postgresql",
          read_time: 7,
          reads: 64,
          reads_trend: "up",
          published_at: new Date("2026-11-20T12:00:00Z"),
          is_featured: false,
        }}
      />
    );

    expect(screen.getByText("Nov 20, 2026")).toBeInTheDocument();
  });
});

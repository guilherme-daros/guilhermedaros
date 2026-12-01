import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import AdminDashboard from "../page";
import { postService } from "@/lib/services/postService";
import { messageService } from "@/lib/services/messageService";
import { subscriberService } from "@/lib/services/subscriberService";

vi.mock("@/lib/services/postService", () => ({
  postService: {
    getDashboardPostSummary: vi.fn(),
  },
}));

vi.mock("@/lib/services/messageService", () => ({
  messageService: {
    getDashboardMessageSummary: vi.fn(),
  },
}));

vi.mock("@/lib/services/subscriberService", () => ({
  subscriberService: {
    getSubscriberCount: vi.fn(),
  },
}));

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

describe("AdminDashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders dashboard statistics and recent data", async () => {
    vi.mocked(postService.getDashboardPostSummary).mockResolvedValue({
      count: 10,
      recent: [
        {
          id: 1,
          title: "Recent Post",
          slug: "recent-post",
          excerpt: "Exc",
          content: "",
          tag: "news",
          read_time: 4,
          reads: 12,
          reads_trend: "up",
          published_at: new Date("2026-01-01"),
          is_featured: false,
        },
      ],
    });

    vi.mocked(messageService.getDashboardMessageSummary).mockResolvedValue({
      count: 15,
      unreadCount: 2,
      recent: [
        {
          id: 1,
          name: "Alice",
          email: "alice@example.com",
          subject: "Hello",
          body: "Hi",
          read: false,
          created_at: new Date("2026-01-02"),
        },
        {
          id: 2,
          name: "Bob",
          email: "bob@example.com",
          subject: "",
          body: "Hey",
          read: true,
          created_at: new Date("2026-01-03"),
        },
      ],
    });

    vi.mocked(subscriberService.getSubscriberCount).mockResolvedValue(100);

    const PageContent = await AdminDashboard();
    render(PageContent);

    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("15")).toBeInTheDocument();
    expect(screen.getByText("100")).toBeInTheDocument();
    expect(screen.getByText("2 unread")).toBeInTheDocument();

    expect(screen.getByText("Recent Post")).toHaveAttribute(
      "href",
      "/post/recent-post"
    );
    expect(screen.getByText("news")).toBeInTheDocument();

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Hello")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText("(no subject)")).toBeInTheDocument();
  });
});

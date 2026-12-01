import type { Subscriber } from "@prisma/client";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import AdminSubscribers from "../page";
import { subscriberService } from "@/lib/services/subscriberService";
import { getServerSession } from "next-auth";

vi.mock("@/lib/services/subscriberService", () => ({
  subscriberService: {
    getAllSubscribers: vi.fn(),
  },
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@/components/admin/SubscribersClient", () => ({
  default: ({
    subscribers,
    isAdmin,
  }: {
    subscribers: Subscriber[];
    isAdmin: boolean;
  }) => (
    <div data-testid="subscribers-client">
      <span>Admin: {isAdmin ? "Yes" : "No"}</span>
      <span>Count: {subscribers.length}</span>
    </div>
  ),
}));

const mockSubscribers: Subscriber[] = [
  {
    id: 1,
    email: "sub1@example.com",
    subscribed_at: new Date("2026-01-01T00:00:00Z"),
  },
];

describe("AdminSubscribers Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("passes subscribers and isAdmin=true to SubscribersClient for admin user", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "1", name: "admin", role: "admin" },
      expires: "",
    });
    vi.mocked(subscriberService.getAllSubscribers).mockResolvedValue(
      mockSubscribers
    );

    const PageContent = await AdminSubscribers();
    render(PageContent);

    expect(screen.getByTestId("subscribers-client")).toBeInTheDocument();
    expect(screen.getByText("Admin: Yes")).toBeInTheDocument();
    expect(screen.getByText("Count: 1")).toBeInTheDocument();
  });

  it("passes subscribers and isAdmin=false to SubscribersClient for viewer user", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "2", name: "viewer", role: "viewer" },
      expires: "",
    });
    vi.mocked(subscriberService.getAllSubscribers).mockResolvedValue(
      mockSubscribers
    );

    const PageContent = await AdminSubscribers();
    render(PageContent);

    expect(screen.getByTestId("subscribers-client")).toBeInTheDocument();
    expect(screen.getByText("Admin: No")).toBeInTheDocument();
    expect(screen.getByText("Count: 1")).toBeInTheDocument();
  });
});

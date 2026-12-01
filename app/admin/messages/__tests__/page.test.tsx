import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import AdminMessages from "../page";
import { messageService } from "@/lib/services/messageService";
import { getServerSession } from "next-auth";
import type { MessageRowData } from "@/components/admin/MessageItem";

vi.mock("@/lib/services/messageService", () => ({
  messageService: {
    getMessages: vi.fn(),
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

vi.mock("@/components/admin/MessageItem", () => ({
  default: ({ msg, isAdmin }: { msg: MessageRowData; isAdmin?: boolean }) => (
    <tr data-testid={`message-item-${msg.id}`}>
      <td>{msg.subject}</td>
      <td>{isAdmin ? "admin" : "viewer"}</td>
    </tr>
  ),
}));

describe("AdminMessages Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "1", name: "admin", role: "admin" },
      expires: "",
    });
  });

  it("renders messages and handles unread_first=1", async () => {
    vi.mocked(messageService.getMessages).mockResolvedValue([
      {
        id: 1,
        name: "Alice",
        email: "alice@test.com",
        subject: "Hello",
        body: "Body 1",
        read: false,
        created_at: new Date(),
      },
      {
        id: 2,
        name: "Bob",
        email: "bob@test.com",
        subject: "Test",
        body: "Body 2",
        read: true,
        created_at: new Date(),
      },
    ]);

    const PageContent = await AdminMessages({
      searchParams: Promise.resolve({ unread_first: "1" }),
    });
    render(PageContent);

    expect(messageService.getMessages).toHaveBeenCalledWith({
      unreadFirst: true,
    });

    expect(screen.getByTestId("message-item-1")).toBeInTheDocument();
    expect(screen.getByTestId("message-item-2")).toBeInTheDocument();
    expect(screen.getByText("Hello")).toBeInTheDocument();
    expect(screen.getByText("Test")).toBeInTheDocument();

    const allLink = screen.getByText("All");
    expect(allLink).toHaveAttribute("href", "/admin/messages");
  });

  it("renders messages and handles default ordering", async () => {
    vi.mocked(messageService.getMessages).mockResolvedValue([]);

    const PageContent = await AdminMessages({
      searchParams: Promise.resolve({}),
    });
    render(PageContent);

    expect(messageService.getMessages).toHaveBeenCalledWith({
      unreadFirst: false,
    });

    expect(screen.getByText("No messages yet.")).toBeInTheDocument();

    const newLink = screen.getByText("New");
    expect(newLink).toHaveAttribute("href", "/admin/messages?unread_first=1");
  });
});

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import MessageItem, { type MessageRowData } from "../MessageItem";
import { markMessageRead, deleteMessage } from "@/app/actions/admin";

vi.mock("@/app/actions/admin", () => ({
  markMessageRead: vi.fn(),
  deleteMessage: vi.fn(),
}));

describe("MessageItem", () => {
  const mockMsg: MessageRowData = {
    id: 1,
    subject: "Test Subject",
    name: "John Doe",
    email: "john@test.com",
    body: "Hello world",
    created_at: "2026-05-21T10:00:00.000Z",
    read: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("confirm", vi.fn().mockReturnValue(true));
  });

  const renderItem = (msg = mockMsg, isAdmin = true) => {
    return render(
      <table>
        <tbody>
          <MessageItem msg={msg} isAdmin={isAdmin} />
        </tbody>
      </table>
    );
  };

  it("renders unread message correctly", () => {
    renderItem();
    expect(screen.getByText("Test Subject")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.queryByText("Hello world")).not.toBeInTheDocument();
  });

  it("opens accordion and marks as read on click for admin", async () => {
    renderItem();

    fireEvent.click(screen.getByText("Test Subject"));

    expect(markMessageRead).toHaveBeenCalledWith(1);

    await waitFor(() => {
      expect(screen.getByText("Hello world")).toBeInTheDocument();
      expect(screen.getByText("John Doe <john@test.com>")).toBeInTheDocument();
    });
  });

  it("opens accordion in read-only mode without mutating for viewer", async () => {
    renderItem(mockMsg, false);

    expect(screen.queryByRole("button", { name: /del/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("Test Subject"));

    expect(markMessageRead).not.toHaveBeenCalled();
    expect(screen.getByText("Hello world")).toBeInTheDocument();
  });

  it("does not call markMessageRead if already read", () => {
    renderItem({ ...mockMsg, read: true });

    fireEvent.click(screen.getByText("Test Subject"));

    expect(markMessageRead).not.toHaveBeenCalled();
    expect(screen.getByText("Hello world")).toBeInTheDocument();
  });

  it("deletes the message and hides it", async () => {
    renderItem();

    const delBtn = screen.getByRole("button", { name: /del/i });
    fireEvent.click(delBtn);

    expect(window.confirm).toHaveBeenCalledWith("Delete this message?");
    expect(deleteMessage).toHaveBeenCalledWith(1);

    await waitFor(() => {
      expect(screen.queryByText("Test Subject")).not.toBeInTheDocument();
    });
  });

  it("stops propagation when delete is clicked so accordion does not open", async () => {
    renderItem();

    const delBtn = screen.getByRole("button", { name: /del/i });
    fireEvent.click(delBtn);

    await waitFor(() => {
      expect(screen.queryByText("Test Subject")).not.toBeInTheDocument();
    });

    expect(markMessageRead).not.toHaveBeenCalled();
  });
});

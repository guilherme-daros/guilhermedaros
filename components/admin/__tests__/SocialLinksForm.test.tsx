import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SocialLinksForm from "../SocialLinksForm";
import AdminLayoutClient from "../AdminLayoutClient";
import { useRouter, usePathname } from "next/navigation";

vi.mock("@/app/actions/admin", () => ({
  updateSocialLinks: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  usePathname: vi.fn(),
}));

const mockLinks = [
  {
    id: 1,
    platform: "Twitter",
    url: "https://twitter.com",
    handle: "@test",
    sort_order: 0,
  },
];

describe("SocialLinksForm", () => {
  const mockRefresh = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(usePathname).mockReturnValue("/admin/social");
    vi.mocked(useRouter).mockReturnValue({
      refresh: mockRefresh,
      push: vi.fn(),
      replace: vi.fn(),
      back: vi.fn(),
      forward: vi.fn(),
      prefetch: vi.fn(),
      bfcacheId: "test",
    });
  });

  it("renders initial links correctly", () => {
    render(<SocialLinksForm initialLinks={mockLinks} />);
    expect(screen.getByDisplayValue("Twitter")).toBeInTheDocument();
    expect(screen.getByDisplayValue("https://twitter.com")).toBeInTheDocument();
    expect(screen.getByDisplayValue("@test")).toBeInTheDocument();
  });

  it("allows adding a new link row", () => {
    render(<SocialLinksForm initialLinks={mockLinks} />);

    expect(screen.getAllByRole("row").length).toBe(2);

    fireEvent.click(screen.getByRole("button", { name: "Add link" }));

    expect(screen.getAllByRole("row").length).toBe(3);
  });

  it("allows removing a link row", () => {
    render(<SocialLinksForm initialLinks={mockLinks} />);

    fireEvent.click(screen.getByText("DEL"));

    expect(screen.getAllByRole("row").length).toBe(1);
  });

  it("allows editing link fields", () => {
    render(<SocialLinksForm initialLinks={mockLinks} />);

    const platformInput = screen.getByDisplayValue("Twitter");
    fireEvent.change(platformInput, { target: { value: "X" } });

    expect(screen.getByDisplayValue("X")).toBeInTheDocument();
  });

  it("wires header Save changes button via form id when rendered inside AdminLayoutClient", () => {
    const { container } = render(
      <AdminLayoutClient role="admin" username="admin">
        <SocialLinksForm initialLinks={mockLinks} />
      </AdminLayoutClient>
    );

    const saveBtn = screen.getByRole("button", { name: "Save changes" });
    const formEl = container.querySelector("form#social-links-form");

    expect(formEl).not.toBeNull();
    expect(saveBtn).toHaveAttribute("form", "social-links-form");
    expect(saveBtn).toHaveAttribute("type", "submit");
  });
});

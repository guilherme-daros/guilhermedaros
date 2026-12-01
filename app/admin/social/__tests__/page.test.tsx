import type { SocialLink } from "@prisma/client";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import AdminSocialLinks from "../page";
import { socialService } from "@/lib/services/socialService";
import { getServerSession } from "next-auth";

vi.mock("@/lib/services/socialService", () => ({
  socialService: {
    getAllSocialLinks: vi.fn(),
  },
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@/components/admin/SocialLinksForm", () => ({
  default: ({ initialLinks }: { initialLinks: SocialLink[] }) => (
    <div data-testid="social-links-form">
      Form with {initialLinks.length} links
    </div>
  ),
}));

const mockLinks: SocialLink[] = [
  {
    id: 1,
    platform: "GitHub",
    url: "https://github.com",
    handle: "@test",
    sort_order: 0,
  },
];

describe("AdminSocialLinks Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders SocialLinksForm for admin user", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "1", name: "admin", role: "admin" },
      expires: "",
    });
    vi.mocked(socialService.getAllSocialLinks).mockResolvedValue(mockLinks);

    const PageContent = await AdminSocialLinks();
    render(PageContent);

    expect(screen.getByTestId("social-links-form")).toBeInTheDocument();
    expect(screen.getByText("Form with 1 links")).toBeInTheDocument();
  });

  it("renders read-only table for viewer user", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "2", name: "viewer", role: "viewer" },
      expires: "",
    });
    vi.mocked(socialService.getAllSocialLinks).mockResolvedValue(mockLinks);

    const PageContent = await AdminSocialLinks();
    render(PageContent);

    expect(screen.queryByTestId("social-links-form")).not.toBeInTheDocument();
    expect(screen.getByText("Social Links")).toBeInTheDocument();
    expect(screen.getByText("GitHub")).toBeInTheDocument();
    expect(screen.getByText("https://github.com")).toBeInTheDocument();
  });
});

import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import AdminUsers from "../page";
import { userService } from "@/lib/services/userService";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import type { SafeUser } from "@/types";

vi.mock("@/lib/services/userService", () => ({
  userService: {
    getAllUsers: vi.fn(),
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

vi.mock("@/components/admin/CreateUserModal", () => ({
  default: () => <div data-testid="create-user-modal">CreateUserModal</div>,
}));

vi.mock("@/components/admin/DeleteButton", () => ({
  default: ({ disabled, id }: { disabled?: boolean; id: number }) => (
    <button data-testid={`delete-btn-${id}`} disabled={disabled}>
      Delete {id}
    </button>
  ),
}));

const mockUsers: SafeUser[] = [
  {
    id: 1,
    username: "admin",
    role: "admin",
    created_at: new Date("2026-01-01T00:00:00Z"),
  },
  {
    id: 2,
    username: "johndoe",
    role: "viewer",
    created_at: new Date("2026-01-02T00:00:00Z"),
  },
];

describe("AdminUsers Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders users and CreateUserModal when currentUser is admin", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "1", name: "admin", role: "admin" },
      expires: "",
    });
    vi.mocked(userService.getAllUsers).mockResolvedValue(mockUsers);

    const PageContent = await AdminUsers();
    render(PageContent);

    expect(screen.getByText("johndoe")).toBeInTheDocument();
    expect(screen.getAllByText("admin").length).toBeGreaterThan(0);
    expect(screen.getByTestId("create-user-modal")).toBeInTheDocument();

    expect(screen.getByTestId("delete-btn-1")).toBeDisabled();
    expect(screen.getByTestId("delete-btn-2")).not.toBeDisabled();
  });

  it("redirects non-admin users to /admin", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "2", name: "johndoe", role: "viewer" },
      expires: "",
    });

    await expect(AdminUsers()).rejects.toThrow("Redirected to /admin");
    expect(redirect).toHaveBeenCalledWith("/admin");
  });

  it("renders empty state when no users are found", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "1", name: "admin", role: "admin" },
      expires: "",
    });
    vi.mocked(userService.getAllUsers).mockResolvedValue([]);

    const PageContent = await AdminUsers();
    render(PageContent);

    expect(screen.getByText("No users found.")).toBeInTheDocument();
  });
});

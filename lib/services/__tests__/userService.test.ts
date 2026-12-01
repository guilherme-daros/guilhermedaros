import { describe, it, expect, vi, beforeEach } from "vitest";
import { userService } from "../userService";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

const mockTxUser = {
  findUnique: vi.fn(),
  count: vi.fn(),
  delete: vi.fn(),
};

vi.mock("@/lib/prisma", () => ({
  default: {
    user: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("bcryptjs", () => ({
  default: {
    hash: vi.fn(),
    compare: vi.fn(),
  },
}));

describe("userService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(prisma.$transaction).mockImplementation(async (cb) => {
      if (typeof cb === "function") {
        return cb({ user: mockTxUser } as unknown as Parameters<typeof cb>[0]);
      }
      return [];
    });
  });

  it("getAllUsers selects safe fields omitting password_hash", async () => {
    const mockUsers = [
      { id: 1, username: "admin", role: "admin", created_at: new Date() },
    ];
    vi.mocked(prisma.user.findMany).mockResolvedValue(mockUsers as never);

    const result = await userService.getAllUsers();

    expect(result).toEqual(mockUsers);
    expect(prisma.user.findMany).toHaveBeenCalledWith({
      select: {
        id: true,
        username: true,
        role: true,
        created_at: true,
      },
      orderBy: { id: "asc" },
    });
  });

  it("createUser hashes password and creates user", async () => {
    vi.mocked(bcrypt.hash).mockResolvedValue("hashed_password" as never);
    vi.mocked(prisma.user.create).mockResolvedValue({
      id: 1,
      username: "testuser",
      role: "admin",
      created_at: new Date(),
    } as never);

    await userService.createUser({
      username: "testuser",
      password: "password123",
      role: "admin",
    });

    expect(bcrypt.hash).toHaveBeenCalledWith("password123", 10);
    expect(prisma.user.create).toHaveBeenCalledWith({
      data: {
        username: "testuser",
        password_hash: "hashed_password",
        role: "admin",
      },
      select: {
        id: true,
        username: true,
        role: true,
        created_at: true,
      },
    });
  });

  it("createUser rejects short or empty passwords", async () => {
    await expect(
      userService.createUser({
        username: "testuser2",
        password: "short",
        role: "viewer",
      })
    ).rejects.toThrow(/at least 8 characters/i);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it("verifyCredentials runs constant-work bcrypt compare even when user is missing", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
    vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

    const res = await userService.verifyCredentials("ghost", "secret123");

    expect(res).toBeNull();
    expect(bcrypt.compare).toHaveBeenCalledTimes(1);
  });

  it("deleteUser deletes a viewer user inside a transaction", async () => {
    mockTxUser.findUnique.mockResolvedValue({ id: 2, role: "viewer" });
    mockTxUser.delete.mockResolvedValue({ id: 2 });

    await userService.deleteUser(2, 1);

    expect(mockTxUser.delete).toHaveBeenCalledWith({
      where: { id: 2 },
    });
  });

  it("deleteUser blocks self-deletion and deleting the last admin", async () => {
    await expect(userService.deleteUser(1, 1)).rejects.toThrow(
      /cannot delete your own account/i
    );

    mockTxUser.findUnique.mockResolvedValue({ id: 2, role: "admin" });
    mockTxUser.count.mockResolvedValue(1);

    await expect(userService.deleteUser(2, 99)).rejects.toThrow(
      /cannot delete the last admin/i
    );
    expect(mockTxUser.delete).not.toHaveBeenCalled();
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { socialService } from "../socialService";
import prisma from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  default: {
    socialLink: {
      findMany: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

describe("socialService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getAllSocialLinks returns links ordered by sort_order", async () => {
    const mockLinks = [{ id: 1, sort_order: 0 }];
    vi.mocked(prisma.socialLink.findMany).mockResolvedValue(mockLinks as never);

    const result = await socialService.getAllSocialLinks();

    expect(result).toEqual(mockLinks);
    expect(prisma.socialLink.findMany).toHaveBeenCalledWith({
      orderBy: { sort_order: "asc" },
    });
  });

  it("updateSocialLinks executes a transaction with correct operations", async () => {
    const mockTx = {
      socialLink: {
        findMany: vi.fn().mockResolvedValue([{ id: 1 }, { id: 2 }]),
        deleteMany: vi.fn(),
        update: vi.fn(),
        create: vi.fn(),
      },
    };

    vi.mocked(prisma.$transaction).mockImplementation(async (callback) => {
      if (typeof callback === "function") {
        return callback(
          mockTx as unknown as Parameters<typeof callback>[0]
        );
      }
      return [];
    });

    const incomingLinks = [
      { id: 2, platform: "Twitter", url: "https://x.com", sort_order: 0 },
      {
        platform: "GitHub",
        url: "https://github.com",
        handle: "@test",
        sort_order: 1,
      },
    ];

    await socialService.updateSocialLinks(incomingLinks);

    expect(mockTx.socialLink.deleteMany).toHaveBeenCalledWith({
      where: { id: { in: [1] } },
    });

    expect(mockTx.socialLink.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: {
        platform: "Twitter",
        url: "https://x.com",
        handle: "",
        sort_order: 0,
      },
    });

    expect(mockTx.socialLink.create).toHaveBeenCalledWith({
      data: {
        platform: "GitHub",
        url: "https://github.com",
        handle: "@test",
        sort_order: 1,
      },
    });
  });
});

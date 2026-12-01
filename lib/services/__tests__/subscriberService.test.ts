import { describe, it, expect, vi, beforeEach } from "vitest";
import { subscriberService } from "../subscriberService";
import prisma from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  default: {
    subscriber: {
      findMany: vi.fn(),
      count: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
      create: vi.fn(),
    },
  },
}));

describe("subscriberService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getAllSubscribers returns subscribers ordered by subscribed_at", async () => {
    const mockSubscribers = [{ id: 1 }];
    vi.mocked(prisma.subscriber.findMany).mockResolvedValue(
      mockSubscribers as never
    );

    const result = await subscriberService.getAllSubscribers();

    expect(result).toEqual(mockSubscribers);
    expect(prisma.subscriber.findMany).toHaveBeenCalledWith({
      orderBy: { subscribed_at: "desc" },
    });
  });

  it("deleteSubscriber deletes a single subscriber", async () => {
    vi.mocked(prisma.subscriber.delete).mockResolvedValue({ id: 1 } as never);

    await subscriberService.deleteSubscriber(1);

    expect(prisma.subscriber.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });

  it("deleteManySubscribers deletes multiple subscribers", async () => {
    vi.mocked(prisma.subscriber.deleteMany).mockResolvedValue({
      count: 2,
    } as never);

    await subscriberService.deleteManySubscribers([1, 2]);

    expect(prisma.subscriber.deleteMany).toHaveBeenCalledWith({
      where: { id: { in: [1, 2] } },
    });
  });

  it("addSubscriber normalizes email and creates a new subscriber", async () => {
    vi.mocked(prisma.subscriber.create).mockResolvedValue({
      id: 1,
      email: "test@example.com",
    } as never);

    await subscriberService.addSubscriber("  TEST@Example.com ");

    expect(prisma.subscriber.create).toHaveBeenCalledWith({
      data: { email: "test@example.com" },
    });
  });
});

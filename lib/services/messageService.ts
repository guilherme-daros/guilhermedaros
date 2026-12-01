import prisma from "@/lib/prisma";

export const messageService = {
  async getAllMessages() {
    return prisma.message.findMany({
      orderBy: { created_at: "desc" },
    });
  },

  async getMessages(options?: { unreadFirst?: boolean }) {
    return prisma.message.findMany({
      orderBy: options?.unreadFirst
        ? [{ read: "asc" }, { id: "desc" }]
        : { id: "desc" },
    });
  },

  async getDashboardMessageSummary() {
    const [count, unreadCount, recent] = await Promise.all([
      prisma.message.count(),
      prisma.message.count({ where: { read: false } }),
      prisma.message.findMany({
        orderBy: { id: "desc" },
        take: 5,
      }),
    ]);

    return { count, unreadCount, recent };
  },

  async markAsRead(id: number) {
    return prisma.message.update({
      where: { id },
      data: { read: true },
    });
  },

  async deleteMessage(id: number) {
    return prisma.message.delete({
      where: { id },
    });
  },

  async createMessage(data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) {
    return prisma.message.create({
      data: {
        body: data.message,
        name: data.name,
        email: data.email,
        subject: data.subject,
        read: false,
      },
    });
  },
};

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import type { SafeUser, UserRole } from "@/types";

// Valid cost-10 bcrypt hash used for constant-work comparison when a username does not exist
const DUMMY_PASSWORD_HASH =
  "$2b$10$CwTycUXWue0Thq9StjUM0uJ8hQvK0i9cF8R8vV5yM8H1wD9xL2e6K";

export const userService = {
  async getAllUsers(): Promise<SafeUser[]> {
    return prisma.user.findMany({
      select: {
        id: true,
        username: true,
        role: true,
        created_at: true,
      },
      orderBy: { id: "asc" },
    });
  },

  async createUser(data: {
    username: string;
    password: string;
    role: UserRole;
  }): Promise<SafeUser> {
    if (!data.password || data.password.length < 8) {
      throw new Error("Password must be at least 8 characters long");
    }

    const password_hash = await bcrypt.hash(data.password, 10);

    return prisma.user.create({
      data: {
        username: data.username,
        password_hash,
        role: data.role,
      },
      select: {
        id: true,
        username: true,
        role: true,
        created_at: true,
      },
    });
  },

  async verifyCredentials(
    username: string,
    password: string
  ): Promise<{ id: string; name: string; role: string } | null> {
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user || !user.password_hash) {
      await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return null;
    }

    return {
      id: String(user.id),
      name: user.username,
      role: user.role,
    };
  },

  async deleteUser(id: number, actorId?: number) {
    if (actorId !== undefined && id === actorId) {
      throw new Error("You cannot delete your own account");
    }

    return prisma.$transaction(async (tx) => {
      const target = await tx.user.findUnique({
        where: { id },
        select: { id: true, role: true },
      });

      if (!target) {
        throw new Error("User not found");
      }

      if (target.role === "admin") {
        const adminCount = await tx.user.count({
          where: { role: "admin" },
        });
        if (adminCount <= 1) {
          throw new Error("Cannot delete the last admin user");
        }
      }

      return tx.user.delete({
        where: { id },
      });
    });
  },
};

import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { userService } from "@/lib/services/userService";
import { getClientIp, isRateLimited } from "@/lib/rateLimit";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        const ip = await getClientIp();
        if (isRateLimited(`login:${ip}`, { limit: 10, windowMs: 15 * 60 * 1000 })) {
          return null;
        }

        try {
          return await userService.verifyCredentials(
            credentials.username.trim(),
            credentials.password
          );
        } catch (error) {
          console.error("Auth error during authorize:", error);
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id ?? token.sub ?? "";
        session.user.role = token.role ?? "viewer";
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};

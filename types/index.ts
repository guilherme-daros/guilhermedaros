// ─── Shared page types ────────────────────────────────────────────────────────

/** Type for Next.js App Router searchParams prop */
export type PageSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

// ─── Shared action types ──────────────────────────────────────────────────────

/** Standard return type for all server actions */
export type ActionState = {
  error?: string;
  success?: boolean;
};

// ─── Domain types ─────────────────────────────────────────────────────────────

export type UserRole = "admin" | "viewer";

export interface SafeUser {
  id: number;
  username: string;
  role: string;
  created_at: Date;
}

export interface BlogMetrics {
  totalPosts: number;
  totalReads: number;
  totalTopics: number;
  avgReadTime: number;
}

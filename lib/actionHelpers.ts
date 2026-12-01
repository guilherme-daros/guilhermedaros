import { getServerSession, type Session } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import type { ActionState } from "@/types";

export function isNextRedirectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string" &&
    ((error as { digest: string }).digest.includes("NEXT_REDIRECT") ||
      (error as { digest: string }).digest.includes("NEXT_NOT_FOUND"))
  );
}

/**
 * Formats Zod validation issues or generic Error instances into a clean UI error string.
 */
export function formatActionError(
  error: unknown,
  fallback = "An unexpected error occurred"
): string {
  if (error instanceof z.ZodError) {
    return error.issues
      .map((issue) => {
        const path = issue.path.join(".");
        return path ? `${path}: ${issue.message}` : issue.message;
      })
      .join(", ");
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

/**
 * Wraps an admin server action with authentication + admin role check.
 * Throws "Unauthorized" if the session is missing or user is not admin.
 */
export async function withAdminAction<T>(
  fn: (session: Session) => Promise<T>
): Promise<T> {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    throw new Error("Unauthorized");
  }
  return fn(session);
}

/**
 * Wraps any authenticated server action (viewer or admin).
 * Throws "Unauthorized" if there is no active session.
 */
export async function withAuthAction<T>(
  fn: (session: Session) => Promise<T>
): Promise<T> {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  return fn(session);
}

/**
 * Wraps an admin action that returns ActionState,
 * catching errors and returning them as { error } automatically.
 */
export async function withAdminActionState(
  fn: (session: Session) => Promise<ActionState>,
  fallbackError = "An unexpected error occurred"
): Promise<ActionState> {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return { error: "Unauthorized" };
    }
    return await fn(session);
  } catch (error: unknown) {
    if (isNextRedirectError(error)) throw error;
    return { error: formatActionError(error, fallbackError) };
  }
}

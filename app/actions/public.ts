"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { messageService } from "@/lib/services/messageService";
import { subscriberService } from "@/lib/services/subscriberService";
import { postService } from "@/lib/services/postService";
import { isRateLimited, getClientIp } from "@/lib/rateLimit";
import { formatActionError } from "@/lib/actionHelpers";
import type { ActionState } from "@/types";

// ─── Schemas ──────────────────────────────────────────────────────────────────

const ContactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email address").max(254),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(1, "Message is required").max(5_000),
});

const NewsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .max(254),
});

const PostViewSlugSchema = z.string().trim().min(1).max(200);

// ─── Actions ──────────────────────────────────────────────────────────────────

export async function submitContactForm(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    const ip = await getClientIp();
    // 5 submissions per 10 minutes per IP
    if (isRateLimited(`contact:${ip}`, { limit: 5, windowMs: 10 * 60 * 1000 })) {
      return {
        error: "Too many requests. Please wait a few minutes and try again.",
      };
    }

    const rawSubject = formData.get("subject");
    const data = ContactSchema.parse({
      name: formData.get("name"),
      email: formData.get("email"),
      subject:
        typeof rawSubject === "string" && rawSubject.trim().length > 0
          ? rawSubject
          : undefined,
      message: formData.get("message"),
    });

    await messageService.createMessage({
      name: data.name,
      email: data.email,
      subject: data.subject ?? "",
      message: data.message,
    });

    return { success: true };
  } catch (error: unknown) {
    console.error("Contact form error:", error);
    return { error: formatActionError(error, "Failed to send message") };
  }
}

export async function subscribeNewsletter(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    const ip = await getClientIp();
    // 3 subscriptions per 10 minutes per IP
    if (
      isRateLimited(`newsletter:${ip}`, { limit: 3, windowMs: 10 * 60 * 1000 })
    ) {
      return {
        error: "Too many requests. Please wait a few minutes and try again.",
      };
    }

    const data = NewsletterSchema.parse({
      email: formData.get("email"),
    });

    await subscriberService.addSubscriber(data.email);

    return { success: true };
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: unknown }).code === "P2002"
    ) {
      return { error: "You are already subscribed to our newsletter!" };
    }
    console.error("Newsletter error:", error);
    return { error: formatActionError(error, "Failed to subscribe") };
  }
}

export async function recordPostView(slug: string): Promise<void> {
  try {
    const parsedSlug = PostViewSlugSchema.parse(slug);
    const ip = await getClientIp();

    // Count at most 1 view per IP per post every 30 minutes
    if (
      isRateLimited(`view:${ip}:${parsedSlug}`, {
        limit: 1,
        windowMs: 30 * 60 * 1000,
      })
    ) {
      return;
    }

    await postService.incrementPostReads(parsedSlug);
    revalidatePath("/");
    revalidatePath(`/post/${parsedSlug}`);
  } catch (error: unknown) {
    console.error("Record post view error:", error);
  }
}

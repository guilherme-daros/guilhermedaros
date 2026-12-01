"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { postService } from "@/lib/services/postService";
import { userService } from "@/lib/services/userService";
import { socialService } from "@/lib/services/socialService";
import { messageService } from "@/lib/services/messageService";
import { subscriberService } from "@/lib/services/subscriberService";
import {
  formatActionError,
  isNextRedirectError,
  withAdminAction,
  withAdminActionState,
} from "@/lib/actionHelpers";
import {
  PositiveIdSchema,
  PostSchema,
  SocialLinksSchema,
  SubscriberIdsSchema,
  UserSchema,
  type SocialLinkPayload,
} from "@/lib/validations/admin";
import type { ActionState } from "@/types";

export type { ActionState, SocialLinkPayload };

export async function createPost(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    await withAdminAction(async () => {
      const data = PostSchema.parse({
        title: formData.get("title"),
        slug: formData.get("slug"),
        excerpt: formData.get("excerpt"),
        content: formData.get("content") ?? "",
        tag: formData.get("tag"),
        read_time: formData.get("read_time"),
        published_at: formData.get("published_at"),
        is_featured: formData.get("is_featured") === "1",
      });

      await postService.createPost(data);

      revalidatePath("/");
      revalidatePath("/archive");
      revalidatePath(`/post/${data.slug}`);
      revalidatePath("/admin");
      revalidatePath("/admin/posts");
    });
  } catch (error: unknown) {
    if (isNextRedirectError(error)) throw error;
    console.error("Create post error:", error);
    return { error: formatActionError(error, "Failed to create post") };
  }

  redirect("/admin/posts");
}

export async function updatePost(
  id: number,
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    await withAdminAction(async () => {
      const postId = PositiveIdSchema.parse(id);
      const data = PostSchema.parse({
        title: formData.get("title"),
        slug: formData.get("slug"),
        excerpt: formData.get("excerpt"),
        content: formData.get("content") ?? "",
        tag: formData.get("tag"),
        read_time: formData.get("read_time"),
        published_at: formData.get("published_at"),
        is_featured: formData.get("is_featured") === "1",
      });

      await postService.updatePost(postId, data);

      revalidatePath("/");
      revalidatePath(`/post/${data.slug}`);
      revalidatePath("/archive");
      revalidatePath("/admin");
      revalidatePath("/admin/posts");
    });
  } catch (error: unknown) {
    if (isNextRedirectError(error)) throw error;
    console.error("Update post error:", error);
    return { error: formatActionError(error, "Failed to update post") };
  }

  redirect("/admin/posts");
}

export async function deletePost(id: number): Promise<void> {
  await withAdminAction(async () => {
    const postId = PositiveIdSchema.parse(id);
    await postService.deletePost(postId);

    revalidatePath("/");
    revalidatePath("/archive");
    revalidatePath("/admin");
    revalidatePath("/admin/posts");
  });
}

export async function featurePost(id: number): Promise<void> {
  await withAdminAction(async () => {
    const postId = PositiveIdSchema.parse(id);
    await postService.featurePost(postId);

    revalidatePath("/");
    revalidatePath("/admin/posts");
  });
}

export async function markMessageRead(id: number): Promise<void> {
  await withAdminAction(async () => {
    const messageId = PositiveIdSchema.parse(id);
    await messageService.markAsRead(messageId);

    revalidatePath("/admin/messages");
    revalidatePath("/admin");
  });
}

export async function deleteMessage(id: number): Promise<void> {
  await withAdminAction(async () => {
    const messageId = PositiveIdSchema.parse(id);
    await messageService.deleteMessage(messageId);

    revalidatePath("/admin/messages");
    revalidatePath("/admin");
  });
}

export async function deleteSubscriber(id: number): Promise<void> {
  await withAdminAction(async () => {
    const subscriberId = PositiveIdSchema.parse(id);
    await subscriberService.deleteSubscriber(subscriberId);

    revalidatePath("/admin/subscribers");
    revalidatePath("/admin");
  });
}

export async function deleteSubscribers(ids: number[]): Promise<void> {
  await withAdminAction(async () => {
    const parsedIds = SubscriberIdsSchema.parse(ids);
    await subscriberService.deleteManySubscribers(parsedIds);

    revalidatePath("/admin/subscribers");
    revalidatePath("/admin");
  });
}

export async function createUser(formData: FormData): Promise<void> {
  await withAdminAction(async () => {
    const data = UserSchema.parse({
      username: formData.get("username"),
      password: formData.get("password"),
      role: formData.get("role"),
    });

    await userService.createUser(data);

    revalidatePath("/admin/users");
  });
}

export async function deleteUser(id: number): Promise<void> {
  await withAdminAction(async (session) => {
    const targetId = PositiveIdSchema.parse(id);
    const parsedActorId = session.user.id ? Number(session.user.id) : NaN;

    if (!Number.isNaN(parsedActorId) && parsedActorId > 0) {
      await userService.deleteUser(targetId, parsedActorId);
    } else {
      await userService.deleteUser(targetId);
    }

    revalidatePath("/admin/users");
  });
}

export async function updateSocialLinks(
  _prevState: ActionState | null,
  links: SocialLinkPayload[]
): Promise<ActionState> {
  return withAdminActionState(async () => {
    const data = SocialLinksSchema.parse(links);
    await socialService.updateSocialLinks(data);

    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/contact");
    revalidatePath("/admin/social");
    return { success: true };
  }, "Failed to update social links");
}

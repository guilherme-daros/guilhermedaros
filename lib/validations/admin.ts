import { z } from "zod";

export const PositiveIdSchema = z.number().int().positive();

export const SubscriberIdsSchema = z.array(PositiveIdSchema).min(1).max(500);

export const PostSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .max(200)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must contain only lowercase letters, numbers, and hyphens"
    ),
  excerpt: z.string().trim().min(1, "Excerpt is required").max(1_000),
  content: z.string().max(200_000),
  tag: z.string().trim().min(1, "Tag is required").max(50),
  read_time: z.coerce.number().int().min(1).max(300),
  published_at: z
    .string()
    .min(1, "Published date is required")
    .refine((val) => !Number.isNaN(Date.parse(val)), "Invalid published date"),
  is_featured: z.boolean(),
});

export const UserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(50)
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      "Username can only contain letters, numbers, dots, underscores, and hyphens"
    ),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  role: z.enum(["admin", "viewer"]),
});

export const SocialLinksSchema = z.array(
  z.object({
    id: PositiveIdSchema.optional(),
    platform: z.string().trim().min(1, "Platform is required").max(50),
    url: z
      .string()
      .trim()
      .url("Invalid URL")
      .max(500)
      .refine((val) => {
        try {
          const parsed = new URL(val);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      }, "URL must use http:// or https://"),
    handle: z.string().trim().max(100).optional(),
    sort_order: z.number().int().min(0),
  })
);

export type SocialLinkPayload = z.infer<typeof SocialLinksSchema>[number];

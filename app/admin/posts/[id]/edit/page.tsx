import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { postService } from "@/lib/services/postService";
import PostForm from "@/components/admin/PostForm";
import AdminPageLayout from "@/components/admin/AdminPageLayout";

export const metadata: Metadata = {
  title: "Edit Post — guilhermedaros.admin",
};

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    redirect("/admin/posts");
  }

  const { id } = await params;
  const postId = Number(id);

  if (!Number.isInteger(postId) || postId <= 0) {
    notFound();
  }

  const [post, tags] = await Promise.all([
    postService.getPostById(postId),
    postService.getDistinctTags(),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <AdminPageLayout title="Edit Post" count={0} itemName="" action={null}>
      <PostForm post={post} tags={tags} />
    </AdminPageLayout>
  );
}

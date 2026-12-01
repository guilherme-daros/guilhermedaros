import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { postService } from "@/lib/services/postService";
import PostForm from "@/components/admin/PostForm";
import AdminPageLayout from "@/components/admin/AdminPageLayout";

export const metadata: Metadata = {
  title: "New Post — guilhermedaros.admin",
};

export default async function NewPostPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    redirect("/admin/posts");
  }

  const tags = await postService.getDistinctTags();

  return (
    <AdminPageLayout title="New Post" count={0} itemName="" action={null}>
      <PostForm tags={tags} />
    </AdminPageLayout>
  );
}

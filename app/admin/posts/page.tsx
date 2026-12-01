import Link from "next/link";
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { postService } from "@/lib/services/postService";
import { deletePost, featurePost } from "@/app/actions/admin";
import AdminPageLayout from "@/components/admin/AdminPageLayout";
import AdminTable from "@/components/admin/AdminTable";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Posts — guilhermedaros.admin",
};

export default async function AdminPosts() {
  const [session, posts] = await Promise.all([
    getServerSession(authOptions),
    postService.getAllPosts(),
  ]);
  const isAdmin = session?.user?.role === "admin";

  const headers = [
    <th key="id">ID</th>,
    <th key="title" style={{ width: "100%" }}>
      Title
    </th>,
    <th key="tag">Tag</th>,
    <th key="date">Date</th>,
    <th key="views">Views</th>,
    <th key="featured">Featured</th>,
    ...(isAdmin ? [<th key="actions">Actions</th>] : []),
  ];

  return (
    <AdminPageLayout
      title="Posts"
      count={posts.length}
      itemName="post"
      action={
        isAdmin ? (
          <Link
            href="/admin/posts/new"
            className="font-mono text-xs uppercase tracking-widest px-3.5 py-1.5 bg-primary text-white border border-primary rounded-[var(--radius)] transition-colors duration-150 hover:bg-[#e05e00] hover:border-[#e05e00] no-underline inline-flex items-center justify-center"
          >
            + New Post
          </Link>
        ) : null
      }
    >
      <AdminTable
        isEmpty={posts.length === 0}
        emptyMessage="No posts found."
        headers={headers}
      >
        {posts.map((post) => (
          <tr key={post.id}>
            <td className="mono">{post.id}</td>
            <td>
              {isAdmin ? (
                <Link href={`/admin/posts/${post.id}/edit`}>{post.title}</Link>
              ) : (
                <Link href={`/post/${post.slug}`}>{post.title}</Link>
              )}
            </td>
            <td>
              <Badge variant="primary">{post.tag}</Badge>
            </td>
            <td className="mono">
              {new Date(post.published_at).toISOString().slice(0, 10)}
            </td>
            <td className="mono">{post.reads}</td>
            <td>
              {post.is_featured ? (
                <span className="font-mono text-[10px] uppercase tracking-[1.92px] text-[var(--chart-green)] border border-[var(--chart-green)]/40 px-2 py-1 rounded-[var(--radius)] inline-flex items-center justify-center whitespace-nowrap">
                  Yes
                </span>
              ) : isAdmin ? (
                <form
                  action={async () => {
                    "use server";
                    await featurePost(post.id);
                  }}
                >
                  <button
                    type="submit"
                    className="font-mono text-[11px] bg-transparent text-muted-foreground border border-border rounded-[var(--radius)] px-2 py-1 cursor-pointer transition-colors duration-150 hover:text-[var(--heading-color)] hover:border-primary/60"
                  >
                    Feature
                  </button>
                </form>
              ) : (
                <span className="font-mono text-[11px] text-muted-foreground">
                  No
                </span>
              )}
            </td>
            {isAdmin && (
              <td>
                <div className="flex gap-2">
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="font-mono text-[11px] bg-transparent text-muted-foreground border border-border rounded-[var(--radius)] px-2 py-1 no-underline transition-colors duration-150 hover:text-[var(--heading-color)] hover:border-primary/60"
                  >
                    Edit
                  </Link>
                  <form
                    action={async () => {
                      "use server";
                      await deletePost(post.id);
                    }}
                  >
                    <button
                      type="submit"
                      className="font-mono text-[11px] bg-transparent text-destructive border border-destructive rounded-[var(--radius)] px-2 py-1 cursor-pointer transition-colors duration-150 hover:bg-destructive/10"
                    >
                      Del
                    </button>
                  </form>
                </div>
              </td>
            )}
          </tr>
        ))}
      </AdminTable>
    </AdminPageLayout>
  );
}

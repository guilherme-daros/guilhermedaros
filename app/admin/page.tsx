import Link from "next/link";
import type { Metadata } from "next";
import { postService } from "@/lib/services/postService";
import { messageService } from "@/lib/services/messageService";
import { subscriberService } from "@/lib/services/subscriberService";
import AdminTable from "@/components/admin/AdminTable";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Dashboard — guilhermedaros.admin",
};

export default async function AdminDashboard() {
  const [postSummary, messageSummary, subCount] = await Promise.all([
    postService.getDashboardPostSummary(),
    messageService.getDashboardMessageSummary(),
    subscriberService.getSubscriberCount(),
  ]);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-border border border-border rounded-[var(--radius)] mb-8 overflow-hidden">
        <div className="bg-[var(--ide-surface)] p-6 flex flex-col gap-1">
          <span className="font-mono text-[10px] tracking-[1.5px] uppercase text-muted-foreground">
            Posts
          </span>
          <span className="font-mono text-[32px] font-medium text-[var(--heading-color)]">
            {postSummary.count}
          </span>
          <Link
            href="/admin/posts"
            className="font-mono text-[11px] text-muted-foreground no-underline mt-2 transition-colors duration-150 hover:text-primary"
          >
            Manage &rarr;
          </Link>
        </div>
        <div className="bg-[var(--ide-surface)] p-6 flex flex-col gap-1">
          <span className="font-mono text-[10px] tracking-[1.5px] uppercase text-muted-foreground">
            Messages
          </span>
          <span className="font-mono text-[32px] font-medium text-[var(--heading-color)]">
            {messageSummary.count}
          </span>
          {messageSummary.unreadCount > 0 && (
            <span className="font-mono text-[11px] text-primary">
              {messageSummary.unreadCount} unread
            </span>
          )}
          <Link
            href="/admin/messages"
            className="font-mono text-[11px] text-muted-foreground no-underline mt-2 transition-colors duration-150 hover:text-primary"
          >
            View inbox &rarr;
          </Link>
        </div>
        <div className="bg-[var(--ide-surface)] p-6 flex flex-col gap-1">
          <span className="font-mono text-[10px] tracking-[1.5px] uppercase text-muted-foreground">
            Subscribers
          </span>
          <span className="font-mono text-[32px] font-medium text-[var(--heading-color)]">
            {subCount}
          </span>
          <Link
            href="/admin/subscribers"
            className="font-mono text-[11px] text-muted-foreground no-underline mt-2 transition-colors duration-150 hover:text-primary"
          >
            View list &rarr;
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="flex flex-col">
          <h2 className="font-mono text-sm font-normal tracking-[-0.015em] text-[var(--heading-color)] mb-4">
            Recent Posts
          </h2>
          <AdminTable
            isEmpty={postSummary.recent.length === 0}
            emptyMessage="No posts yet."
            headers={[
              <th key="title">Title</th>,
              <th key="tag">Tag</th>,
              <th key="date">Date</th>,
            ]}
          >
            {postSummary.recent.map((post) => (
              <tr key={post.id}>
                <td className="max-w-[280px] truncate">
                  <Link
                    href={`/post/${post.slug}`}
                    className="block truncate"
                  >
                    {post.title}
                  </Link>
                </td>
                <td>
                  <Badge variant="primary">{post.tag}</Badge>
                </td>
                <td className="mono">
                  {new Date(post.published_at).toISOString().slice(0, 10)}
                </td>
              </tr>
            ))}
          </AdminTable>
        </section>

        <section className="flex flex-col">
          <h2 className="font-mono text-sm font-normal tracking-[-0.015em] text-[var(--heading-color)] mb-4">
            Recent Messages
          </h2>
          <AdminTable
            isEmpty={messageSummary.recent.length === 0}
            emptyMessage="No messages yet."
            headers={[
              <th key="from">From</th>,
              <th key="subject">Subject</th>,
              <th key="date">Date</th>,
            ]}
          >
            {messageSummary.recent.map((msg) => (
              <tr key={msg.id}>
                <td className="max-w-[280px] truncate">
                  {!msg.read && (
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mr-1.5 align-middle" />
                  )}
                  {msg.name}
                </td>
                <td className="max-w-[280px] truncate">
                  {msg.subject || "(no subject)"}
                </td>
                <td className="mono">
                  {new Date(msg.created_at).toISOString().slice(0, 10)}
                </td>
              </tr>
            ))}
          </AdminTable>
        </section>
      </div>
    </>
  );
}

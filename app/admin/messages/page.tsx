import Link from "next/link";
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { messageService } from "@/lib/services/messageService";
import MessageItem from "@/components/admin/MessageItem";
import AdminPageLayout from "@/components/admin/AdminPageLayout";
import AdminTable from "@/components/admin/AdminTable";
import type { PageSearchParams } from "@/types";

export const metadata: Metadata = {
  title: "Messages — guilhermedaros.admin",
};

export default async function AdminMessages({
  searchParams,
}: {
  searchParams: PageSearchParams;
}) {
  const [{ unread_first }, session] = await Promise.all([
    searchParams,
    getServerSession(authOptions),
  ]);
  const isUnreadFirst = unread_first === "1";
  const isAdmin = session?.user?.role === "admin";

  const messages = await messageService.getMessages({
    unreadFirst: isUnreadFirst,
  });

  const headers = [
    <th key="id">ID</th>,
    <th style={{ width: "100%" }} key="sub">
      Subject
    </th>,
    <th key="date">Date</th>,
    ...(isAdmin
      ? [
          <th style={{ width: "80px" }} key="acts">
            Actions
          </th>,
        ]
      : []),
  ];

  return (
    <AdminPageLayout
      title="Messages"
      count={messages.length}
      itemName="message"
      action={
        <>
          <Link
            href={`/admin/messages${!isUnreadFirst ? "?unread_first=1" : ""}`}
            className={`font-mono text-xs uppercase tracking-widest px-3 py-1.5 border rounded-[var(--radius)] transition-colors duration-150 no-underline inline-flex items-center justify-center ${
              isUnreadFirst
                ? "border-primary text-primary bg-panel"
                : "border-border text-foreground hover:border-primary hover:text-primary hover:bg-panel"
            }`}
          >
            {isUnreadFirst ? "All" : "New"}
          </Link>
          <Link
            href={`/admin/messages${isUnreadFirst ? "?unread_first=1" : ""}`}
            className="font-mono text-xs uppercase tracking-widest px-3 py-1.5 border border-border text-foreground rounded-[var(--radius)] transition-colors duration-150 hover:border-primary hover:text-primary hover:bg-panel no-underline inline-flex items-center justify-center"
          >
            Refresh
          </Link>
        </>
      }
    >
      <AdminTable
        isEmpty={messages.length === 0}
        emptyMessage="No messages yet."
        headers={headers}
      >
        {messages.map((msg) => (
          <MessageItem key={msg.id} msg={msg} isAdmin={isAdmin} />
        ))}
      </AdminTable>
    </AdminPageLayout>
  );
}

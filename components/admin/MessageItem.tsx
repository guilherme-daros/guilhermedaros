"use client";

import { useState } from "react";
import { markMessageRead, deleteMessage } from "@/app/actions/admin";

export interface MessageRowData {
  id: number;
  name: string;
  email: string;
  subject: string;
  body: string;
  read: boolean;
  created_at: Date | string;
}

export default function MessageItem({
  msg,
  isAdmin = true,
}: {
  msg: MessageRowData;
  isAdmin?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRead, setIsRead] = useState(msg.read);
  const [isDeleted, setIsDeleted] = useState(false);

  const toggleOpen = async () => {
    if (!isOpen && !isRead && isAdmin) {
      setIsRead(true);
      await markMessageRead(msg.id);
    }
    setIsOpen((prev) => !prev);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAdmin) return;
    if (confirm("Delete this message?")) {
      await deleteMessage(msg.id);
      setIsDeleted(true);
    }
  };

  if (isDeleted) return null;

  return (
    <>
      <tr
        onClick={() => void toggleOpen()}
        className={`cursor-pointer transition-colors ${
          !isRead ? "bg-surface" : "bg-transparent hover:bg-surface/40"
        }`}
      >
        <td className="mono">{msg.id}</td>
        <td>
          <div className="flex items-center gap-2">
            <span
              className={
                !isRead ? "font-medium text-[var(--heading-color)]" : "text-foreground"
              }
            >
              {msg.subject || "(no subject)"}
            </span>
            {!isRead && (
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
            )}
            <span className="text-xs text-muted-foreground font-normal">
              {msg.name}
            </span>
          </div>
        </td>
        <td className="mono">
          {new Date(msg.created_at).toISOString().slice(0, 10)}
        </td>
        {isAdmin && (
          <td>
            <button
              type="button"
              onClick={(e) => void handleDelete(e)}
              className="font-mono text-[11px] bg-transparent text-destructive border border-destructive rounded-[var(--radius)] px-[10px] py-1 cursor-pointer transition-colors duration-150 hover:bg-destructive/10"
            >
              DEL
            </button>
          </td>
        )}
      </tr>
      {isOpen && (
        <tr>
          <td colSpan={isAdmin ? 4 : 3} className="p-0">
            <div className="p-4 bg-surface border-t border-border">
              <div className="font-mono text-xs text-muted-foreground mb-3">
                {msg.name} &lt;{msg.email}&gt;
              </div>
              <p className="font-sans text-sm leading-relaxed m-0 text-foreground whitespace-pre-wrap">
                {msg.body}
              </p>
              <a
                href={`mailto:${msg.email}`}
                className="font-mono text-[11px] text-muted-foreground bg-transparent border border-border rounded-[var(--radius)] px-[10px] py-1 cursor-pointer no-underline transition-colors duration-150 hover:text-[var(--heading-color)] hover:border-primary/60 mt-4 inline-block"
              >
                Reply via email &rarr;
              </a>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

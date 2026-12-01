"use client";

import { useState, useActionState, useEffect, useCallback, useMemo, useRef } from "react";
import { updateSocialLinks, type SocialLinkPayload } from "@/app/actions/admin";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import AdminPageLayout from "@/components/admin/AdminPageLayout";
import AdminTable from "@/components/admin/AdminTable";
import type { ActionState } from "@/types";

type EditableSocialLink = {
  _rowId: string;
  id?: number;
  platform: string;
  url: string;
  handle: string;
  sort_order: number;
};

type InitialSocialLink = {
  id?: number;
  platform: string;
  url: string;
  handle?: string | null;
  sort_order?: number;
};

const FORM_ID = "social-links-form";

export default function SocialLinksForm({
  initialLinks,
}: {
  initialLinks: InitialSocialLink[];
}) {
  const nextRowCounter = useRef(0);
  const [links, setLinks] = useState<EditableSocialLink[]>(() =>
    initialLinks.map((link, i) => ({
      _rowId: link.id ? `id-${link.id}` : `init-${i}`,
      id: link.id,
      platform: link.platform,
      url: link.url,
      handle: link.handle ?? "",
      sort_order: i,
    }))
  );

  const router = useRouter();

  const [state, formAction, isPending] = useActionState(
    async (prevState: ActionState | null) => {
      const payload: SocialLinkPayload[] = links.map((link, idx) => ({
        ...(link.id ? { id: link.id } : {}),
        platform: link.platform,
        url: link.url,
        handle: link.handle,
        sort_order: idx,
      }));
      return updateSocialLinks(prevState, payload);
    },
    { error: undefined, success: false }
  );

  useEffect(() => {
    if (state?.success) {
      router.refresh();
    }
  }, [state?.success, router]);

  const handleAdd = useCallback(() => {
    nextRowCounter.current += 1;
    const rowId = `new-${nextRowCounter.current}`;
    setLinks((prev) => [
      ...prev,
      {
        _rowId: rowId,
        platform: "",
        url: "",
        handle: "",
        sort_order: prev.length,
      },
    ]);
  }, []);

  const handleRemove = (rowId: string) => {
    setLinks((prev) => prev.filter((item) => item._rowId !== rowId));
  };

  const handleChange = (
    rowId: string,
    field: "platform" | "url" | "handle",
    value: string
  ) => {
    setLinks((prev) =>
      prev.map((item) =>
        item._rowId === rowId ? { ...item, [field]: value } : item
      )
    );
  };

  const actionButtons = useMemo(
    () => (
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleAdd}
          disabled={isPending}
        >
          Add link
        </Button>
        <Button type="submit" form={FORM_ID} disabled={isPending}>
          {isPending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    ),
    [handleAdd, isPending]
  );

  const inputClass =
    "w-full bg-transparent border-none text-inherit outline-none py-1 focus:outline-none";

  return (
    <form id={FORM_ID} action={formAction} className="w-full">
      <AdminPageLayout
        title="Social Links"
        count={links.length}
        itemName="link"
        action={actionButtons}
      >
        {state?.error && (
          <Alert variant="destructive" className="mb-4">
            {state.error}
          </Alert>
        )}

        <div className="mb-4">
          <AdminTable
            headers={[
              <th key="id">ID</th>,
              <th key="platform">Platform</th>,
              <th key="url">URL</th>,
              <th key="handle">Handle</th>,
              <th style={{ width: "80px" }} key="acts">
                Actions
              </th>,
            ]}
          >
            {links.map((link) => (
              <tr key={link._rowId}>
                <td className="mono">{link.id ? link.id : "-"}</td>
                <td>
                  <input
                    type="text"
                    value={link.platform}
                    onChange={(e) =>
                      handleChange(link._rowId, "platform", e.target.value)
                    }
                    placeholder="e.g. Twitter"
                    required
                    disabled={isPending}
                    className={inputClass}
                  />
                </td>
                <td>
                  <input
                    type="url"
                    value={link.url}
                    onChange={(e) =>
                      handleChange(link._rowId, "url", e.target.value)
                    }
                    placeholder="e.g. https://x.com"
                    required
                    disabled={isPending}
                    className={inputClass}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    value={link.handle}
                    onChange={(e) =>
                      handleChange(link._rowId, "handle", e.target.value)
                    }
                    placeholder="e.g. @guilhermedaros"
                    disabled={isPending}
                    className={inputClass}
                  />
                </td>
                <td>
                  <button
                    type="button"
                    className="font-mono text-[11px] bg-transparent text-destructive border border-destructive rounded-[var(--radius)] px-[10px] py-1 cursor-pointer transition-colors duration-150 hover:bg-destructive/10 disabled:text-muted-foreground disabled:border-border disabled:bg-transparent disabled:cursor-not-allowed"
                    onClick={() => handleRemove(link._rowId)}
                    disabled={isPending}
                  >
                    DEL
                  </button>
                </td>
              </tr>
            ))}
          </AdminTable>
        </div>
      </AdminPageLayout>
    </form>
  );
}

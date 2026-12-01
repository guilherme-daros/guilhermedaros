import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { socialService } from "@/lib/services/socialService";
import SocialLinksForm from "@/components/admin/SocialLinksForm";
import AdminPageLayout from "@/components/admin/AdminPageLayout";
import AdminTable from "@/components/admin/AdminTable";

export const metadata: Metadata = {
  title: "Social Links — guilhermedaros.admin",
};

export default async function AdminSocialLinks() {
  const [session, links] = await Promise.all([
    getServerSession(authOptions),
    socialService.getAllSocialLinks(),
  ]);
  const isAdmin = session?.user?.role === "admin";

  if (isAdmin) {
    return <SocialLinksForm initialLinks={links} />;
  }

  return (
    <AdminPageLayout
      title="Social Links"
      count={links.length}
      itemName="link"
      action={null}
    >
      <AdminTable
        isEmpty={links.length === 0}
        emptyMessage="No social links configured."
        headers={[
          <th key="platform">Platform</th>,
          <th key="url" style={{ width: "100%" }}>
            URL
          </th>,
          <th key="handle">Handle</th>,
        ]}
      >
        {links.map((link) => (
          <tr key={link.id}>
            <td>
              <strong>{link.platform}</strong>
            </td>
            <td>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {link.url}
              </a>
            </td>
            <td className="mono">{link.handle}</td>
          </tr>
        ))}
      </AdminTable>
    </AdminPageLayout>
  );
}

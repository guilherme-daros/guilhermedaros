import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { userService } from "@/lib/services/userService";
import DeleteButton from "@/components/admin/DeleteButton";
import { deleteUser } from "@/app/actions/admin";
import CreateUserModal from "@/components/admin/CreateUserModal";
import AdminPageLayout from "@/components/admin/AdminPageLayout";
import AdminTable from "@/components/admin/AdminTable";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Users — guilhermedaros.admin",
};

export default async function AdminUsers() {
  const session = await getServerSession(authOptions);
  const currentUser = session?.user;

  if (currentUser?.role !== "admin") {
    redirect("/admin");
  }

  const users = await userService.getAllUsers();

  return (
    <AdminPageLayout
      title="Users"
      count={users.length}
      itemName="user"
      action={<CreateUserModal />}
    >
      <AdminTable
        isEmpty={users.length === 0}
        emptyMessage="No users found."
        headers={[
          <th key="id">ID</th>,
          <th key="username" style={{ width: "100%" }}>
            Username
          </th>,
          <th key="role">Role</th>,
          <th key="created">Created</th>,
          <th key="actions" style={{ width: "80px" }}>
            Actions
          </th>,
        ]}
      >
        {users.map((u) => {
          const isSelf =
            u.username === currentUser.name ||
            (Boolean(currentUser.id) && String(u.id) === currentUser.id);

          return (
            <tr key={u.id}>
              <td className="mono">{u.id}</td>
              <td className="font-medium text-[var(--heading-color)]">
                {u.username}
              </td>
              <td>
                <Badge variant={u.role === "admin" ? "primary" : "default"}>
                  {u.role}
                </Badge>
              </td>
              <td className="mono">
                {new Date(u.created_at).toISOString().slice(0, 10)}
              </td>
              <td>
                <DeleteButton
                  id={u.id}
                  action={deleteUser}
                  confirmMessage={`Delete user ${u.username}?`}
                  disabled={isSelf}
                />
              </td>
            </tr>
          );
        })}
      </AdminTable>
    </AdminPageLayout>
  );
}

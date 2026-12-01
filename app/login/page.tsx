import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { authOptions } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Login — guilhermedaros.admin",
};

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/admin");
  }

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-background px-6 py-12">
      <LoginForm />
    </main>
  );
}

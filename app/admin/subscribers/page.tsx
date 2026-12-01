import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { subscriberService } from "@/lib/services/subscriberService";
import SubscribersClient from "@/components/admin/SubscribersClient";

export const metadata: Metadata = {
  title: "Subscribers — guilhermedaros.admin",
};

export default async function AdminSubscribers() {
  const [session, subscribers] = await Promise.all([
    getServerSession(authOptions),
    subscriberService.getAllSubscribers(),
  ]);
  const isAdmin = session?.user?.role === "admin";

  return <SubscribersClient subscribers={subscribers} isAdmin={isAdmin} />;
}

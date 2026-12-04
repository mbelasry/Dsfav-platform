import { Suspense } from "react";
import { connection } from "next/server";
import { PageSkeleton } from "@/components/shell/page-skeleton";
import { UserListPage, type UserViewRow } from "@/features/admin/admin-pages";
import { getUsers } from "@/features/admin/data/admin-api";

export default function AdminUsersRoute() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminUsersData />
    </Suspense>
  );
}

async function AdminUsersData() {
  await connection();
  let rows: UserViewRow[] = [];
  let unavailable = false;
  try {
    rows = await getUsers();
  } catch {
    unavailable = true;
  }
  return <UserListPage rows={rows} unavailable={unavailable} />;
}

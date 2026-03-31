import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { createAdminClient } from "@/lib/supabase-server";
import Link from "next/link";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const { page: pageParam, search = "" } = await searchParams;
  const page = Math.max(1, Number(pageParam ?? "1"));
  const pageSize = 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const sb = createAdminClient();
  let query = sb
    .from("User")
    .select("id, email, name, role, isBanned, createdAt, Booking(id)", { count: "exact" })
    .order("id", { ascending: false })
    .range(from, to);

  if (search) {
    query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);
  }

  const { data: rawUsers, count: total } = await query;
  const users = (rawUsers ?? []).map((u: any) => ({
    ...u,
    _count: { bookings: (u.Booking ?? []).length },
  }));
  const pages = Math.ceil((total ?? 0) / pageSize);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Users ({total})</h2>
        <form method="GET">
          <input
            name="search"
            defaultValue={search}
            placeholder="Search name or email…"
            className="border rounded px-3 py-1.5 text-sm w-64"
          />
        </form>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Bookings</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell>{u.id}</TableCell>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Badge variant={u.role === "ADMIN" ? "default" : "secondary"}>
                    {u.role}
                  </Badge>
                </TableCell>
                <TableCell>{u._count.bookings}</TableCell>
                <TableCell>
                  <Badge variant={u.isBanned ? "destructive" : "outline"}>
                    {u.isBanned ? "Banned" : "Active"}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <form
                    action={`/api/admin/users/${u.id}/ban`}
                    method="PATCH"
                    className="inline"
                  >
                    <Link
                      href={`/admin/users/${u.id}`}
                      className="text-blue-600 text-sm hover:underline"
                    >
                      View
                    </Link>
                  </form>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex gap-2 mt-4">
        {page > 1 && (
          <Link
            href={`/admin/users?page=${page - 1}&search=${search}`}
            className="px-3 py-1 border rounded text-sm hover:bg-gray-100"
          >
            Previous
          </Link>
        )}
        <span className="px-3 py-1 text-sm text-gray-500">
          Page {page} / {pages}
        </span>
        {page < pages && (
          <Link
            href={`/admin/users?page=${page + 1}&search=${search}`}
            className="px-3 py-1 border rounded text-sm hover:bg-gray-100"
          >
            Next
          </Link>
        )}
      </div>
    </div>
  );
}

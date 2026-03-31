import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { createAdminClient } from "@/lib/supabase-server";
import Link from "next/link";

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  const { page: pageParam, status } = await searchParams;
  const page = Math.max(1, Number(pageParam ?? "1"));
  const pageSize = 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const sb = createAdminClient();
  let query = sb
    .from("Booking")
    .select(
      `id, scheduledAt, durationMinutes, totalPrice, status,
       student:User(id, name),
       tutor:Tutor(id, user:User(name)),
       subcategory:Subcategory(nameEn)`,
      { count: "exact" }
    )
    .order("createdAt", { ascending: false })
    .range(from, to);

  if (status) query = query.eq("status", status);

  const { data: bookings, count: total } = await query;
  const pages = Math.ceil((total ?? 0) / pageSize);
  const safeBookings = bookings ?? [];

  const statusVariant = (s: string) => {
    if (s === "CONFIRMED") return "default";
    if (s === "CANCELLED") return "destructive";
    return "secondary";
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Bookings ({total})</h2>
        <div className="flex gap-2 text-sm">
          {["", "PENDING", "CONFIRMED", "CANCELLED"].map((s) => (
            <Link
              key={s}
              href={`/admin/bookings${s ? `?status=${s}` : ""}`}
              className="px-3 py-1.5 border rounded hover:bg-gray-100"
            >
              {s || "All"}
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Tutor</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Scheduled</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {safeBookings.map((b: any) => (
              <TableRow key={b.id}>
                <TableCell>{b.id}</TableCell>
                <TableCell>{(b.student as any)?.name}</TableCell>
                <TableCell>{(b.tutor as any)?.user?.name}</TableCell>
                <TableCell>{(b.subcategory as any)?.nameEn}</TableCell>
                <TableCell>{new Date(b.scheduledAt).toLocaleDateString()}</TableCell>
                <TableCell>{b.durationMinutes} min</TableCell>
                <TableCell>${b.totalPrice ? Number(b.totalPrice).toFixed(2) : "—"}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant(b.status) as any}>{b.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex gap-2 mt-4">
        {page > 1 && (
          <Link href={`/admin/bookings?page=${page - 1}&status=${status ?? ""}`} className="px-3 py-1 border rounded text-sm hover:bg-gray-100">Previous</Link>
        )}
        <span className="px-3 py-1 text-sm text-gray-500">Page {page} / {pages}</span>
        {page < pages && (
          <Link href={`/admin/bookings?page=${page + 1}&status=${status ?? ""}`} className="px-3 py-1 border rounded text-sm hover:bg-gray-100">Next</Link>
        )}
      </div>
    </div>
  );
}

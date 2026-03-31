import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { createAdminClient } from "@/lib/supabase-server";
import Link from "next/link";

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam ?? "1"));
  const pageSize = 50;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const sb = createAdminClient();
  const { data: logs, count: total } = await sb
    .from("AuditLog")
    .select("*, admin:User(name)", { count: "exact" })
    .order("createdAt", { ascending: false })
    .range(from, to);

  const pages = Math.ceil((total ?? 0) / pageSize);
  const safeLogs = logs ?? [];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Audit Log ({total})</h2>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Admin</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Note</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {safeLogs.map((l: any) => (
              <TableRow key={l.id}>
                <TableCell>{l.id}</TableCell>
                <TableCell>{(l.admin as any)?.name}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs">{l.action}</Badge>
                </TableCell>
                <TableCell className="text-sm">{l.targetType} #{l.targetId}</TableCell>
                <TableCell className="text-sm text-gray-600 max-w-xs truncate">{l.note ?? "—"}</TableCell>
                <TableCell className="text-sm">{new Date(l.createdAt).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex gap-2 mt-4">
        {page > 1 && <Link href={`/admin/audit?page=${page - 1}`} className="px-3 py-1 border rounded text-sm hover:bg-gray-100">Previous</Link>}
        <span className="px-3 py-1 text-sm text-gray-500">Page {page} / {pages}</span>
        {page < pages && <Link href={`/admin/audit?page=${page + 1}`} className="px-3 py-1 border rounded text-sm hover:bg-gray-100">Next</Link>}
      </div>
    </div>
  );
}

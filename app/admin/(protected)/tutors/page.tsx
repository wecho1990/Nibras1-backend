import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { createAdminClient } from "@/lib/supabase-server";
import Link from "next/link";
import { ApproveButton } from "./approve-button";

export default async function AdminTutorsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; approved?: string }>;
}) {
  const { page: pageParam, approved: approvedParam } = await searchParams;
  const page = Math.max(1, Number(pageParam ?? "1"));
  const pageSize = 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const sb = createAdminClient();
  let query = sb
    .from("Tutor")
    .select(
      `id, hourlyRate, rating, reviewCount, isApproved,
       user:User(id, name, email, isBanned),
       subjects:TutorSubject(subcategory:Subcategory(nameEn))`,
      { count: "exact" }
    )
    .order("id", { ascending: false })
    .range(from, to);

  if (approvedParam !== undefined) query = query.eq("isApproved", approvedParam === "true");

  const { data: tutors, count: total } = await query;
  const pages = Math.ceil((total ?? 0) / pageSize);
  const safeTutors = tutors ?? [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Tutors ({total})</h2>
        <div className="flex gap-2 text-sm">
          <Link href="/admin/tutors" className="px-3 py-1.5 border rounded hover:bg-gray-100">All</Link>
          <Link href="/admin/tutors?approved=false" className="px-3 py-1.5 border rounded hover:bg-gray-100">Pending</Link>
          <Link href="/admin/tutors?approved=true" className="px-3 py-1.5 border rounded hover:bg-gray-100">Approved</Link>
        </div>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Subjects</TableHead>
              <TableHead>Rate</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {safeTutors.map((t: any) => (
              <TableRow key={t.id}>
                <TableCell>{t.id}</TableCell>
                <TableCell className="font-medium">{(t.user as any)?.name}</TableCell>
                <TableCell>{(t.user as any)?.email}</TableCell>
                <TableCell className="text-xs text-gray-600">
                  {(t.subjects as any[])?.map((s: any) => s.subcategory?.nameEn).join(", ")}
                </TableCell>
                <TableCell>${t.hourlyRate ? Number(t.hourlyRate).toFixed(0) : "—"}/hr</TableCell>
                <TableCell>{t.rating ? Number(t.rating).toFixed(1) : "—"} ({t.reviewCount})</TableCell>
                <TableCell>
                  <Badge variant={t.isApproved ? "default" : "secondary"}>
                    {t.isApproved ? "Approved" : "Pending"}
                  </Badge>
                </TableCell>
                <TableCell className="flex gap-2">
                  <Link href={`/admin/tutors/${t.id}`} className="text-blue-600 text-sm hover:underline">View</Link>
                  <ApproveButton tutorId={t.id} isApproved={t.isApproved as boolean} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex gap-2 mt-4">
        {page > 1 && (
          <Link href={`/admin/tutors?page=${page - 1}&approved=${approvedParam ?? ""}`} className="px-3 py-1 border rounded text-sm hover:bg-gray-100">Previous</Link>
        )}
        <span className="px-3 py-1 text-sm text-gray-500">Page {page} / {pages}</span>
        {page < pages && (
          <Link href={`/admin/tutors?page=${page + 1}&approved=${approvedParam ?? ""}`} className="px-3 py-1 border rounded text-sm hover:bg-gray-100">Next</Link>
        )}
      </div>
    </div>
  );
}

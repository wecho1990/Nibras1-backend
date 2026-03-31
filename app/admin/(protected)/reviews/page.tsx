import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { createAdminClient } from "@/lib/supabase-server";
import Link from "next/link";
import { HideReviewButton } from "./hide-button";

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; hidden?: string }>;
}) {
  const { page: pageParam, hidden: hiddenParam } = await searchParams;
  const page = Math.max(1, Number(pageParam ?? "1"));
  const pageSize = 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const sb = createAdminClient();
  let query = sb
    .from("Review")
    .select(
      `id, rating, comment, isHidden, createdAt,
       reviewer:User(name),
       tutor:Tutor(id, user:User(name))`,
      { count: "exact" }
    )
    .order("createdAt", { ascending: false })
    .range(from, to);

  if (hiddenParam !== undefined) query = query.eq("isHidden", hiddenParam === "true");

  const { data: reviews, count: total } = await query;
  const pages = Math.ceil((total ?? 0) / pageSize);
  const safeReviews = reviews ?? [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Reviews ({total})</h2>
        <div className="flex gap-2 text-sm">
          <Link href="/admin/reviews" className="px-3 py-1.5 border rounded hover:bg-gray-100">All</Link>
          <Link href="/admin/reviews?hidden=false" className="px-3 py-1.5 border rounded hover:bg-gray-100">Visible</Link>
          <Link href="/admin/reviews?hidden=true" className="px-3 py-1.5 border rounded hover:bg-gray-100">Hidden</Link>
        </div>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Reviewer</TableHead>
              <TableHead>Tutor</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Comment</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {safeReviews.map((r: any) => (
              <TableRow key={r.id}>
                <TableCell>{r.id}</TableCell>
                <TableCell>{(r.reviewer as any)?.name}</TableCell>
                <TableCell>{(r.tutor as any)?.user?.name}</TableCell>
                <TableCell>⭐ {r.rating}</TableCell>
                <TableCell className="max-w-xs truncate text-sm text-gray-600">
                  {r.comment ?? "—"}
                </TableCell>
                <TableCell>{new Date(r.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant={r.isHidden ? "destructive" : "outline"}>
                    {r.isHidden ? "Hidden" : "Visible"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <HideReviewButton reviewId={r.id} isHidden={r.isHidden} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex gap-2 mt-4">
        {page > 1 && <Link href={`/admin/reviews?page=${page - 1}`} className="px-3 py-1 border rounded text-sm hover:bg-gray-100">Previous</Link>}
        <span className="px-3 py-1 text-sm text-gray-500">Page {page} / {pages}</span>
        {page < pages && <Link href={`/admin/reviews?page=${page + 1}`} className="px-3 py-1 border rounded text-sm hover:bg-gray-100">Next</Link>}
      </div>
    </div>
  );
}

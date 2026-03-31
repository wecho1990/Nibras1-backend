import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { createAdminClient } from "@/lib/supabase-server";
import Link from "next/link";

export default async function AdminCategoriesPage() {
  const sb = createAdminClient();
  const { data: rawCategories } = await sb
    .from("Category")
    .select("id, nameEn, nameAr, icon, Subcategory(id)")
    .order("nameEn", { ascending: true });

  const categories = (rawCategories ?? []).map((c: any) => ({
    ...c,
    _count: { subcategories: (c.Subcategory ?? []).length },
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Categories ({categories.length})</h2>
        <Link
          href="/admin/categories/new"
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
        >
          + New Category
        </Link>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Name (EN)</TableHead>
              <TableHead>Name (AR)</TableHead>
              <TableHead>Icon</TableHead>
              <TableHead>Subcategories</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{c.id}</TableCell>
                <TableCell className="font-medium">{c.nameEn}</TableCell>
                <TableCell>{c.nameAr}</TableCell>
                <TableCell>{c.icon ?? "—"}</TableCell>
                <TableCell>{c._count.subcategories}</TableCell>
                <TableCell>
                  <Link
                    href={`/admin/categories/${c.id}`}
                    className="text-blue-600 text-sm hover:underline"
                  >
                    Edit
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createAdminClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import { BanButton } from "../ban-button";

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = Number(id);
  if (isNaN(userId)) notFound();

  const sb = createAdminClient();
  const { data: user } = await sb
    .from("User")
    .select(
      `id, name, email, role, isBanned, createdAt,
       bookings:Booking(id, status, scheduledAt, subcategory:Subcategory(nameEn))`
    )
    .eq("id", userId)
    .order("createdAt", { referencedTable: "bookings", ascending: false })
    .limit(10, { referencedTable: "bookings" })
    .single();

  if (!user) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <h2 className="text-2xl font-bold">User #{user.id}</h2>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Role:</strong> <Badge>{user.role}</Badge></p>
          <p><strong>Status:</strong>{" "}
            <Badge variant={user.isBanned ? "destructive" : "outline"}>
              {user.isBanned ? "Banned" : "Active"}
            </Badge>
          </p>
          <p><strong>Joined:</strong> {new Date(user.createdAt).toLocaleString()}</p>
          <div className="pt-2">
            <BanButton userId={user.id} isBanned={user.isBanned} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent Bookings</CardTitle></CardHeader>
        <CardContent>
          {!(user.bookings as any[])?.length ? (
            <p className="text-sm text-gray-500">No bookings yet</p>
          ) : (
            <ul className="text-sm space-y-1">
              {(user.bookings as any[])?.map((b: any) => (
                <li key={b.id}>
                  #{b.id} — {b.subcategory?.nameEn} —{" "}
                  <Badge variant="secondary">{b.status}</Badge>{" "}
                  {new Date(b.scheduledAt).toLocaleDateString()}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

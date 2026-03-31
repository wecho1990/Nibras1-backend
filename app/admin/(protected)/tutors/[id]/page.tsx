import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createAdminClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import { BanButton } from "../../users/ban-button";
import { ApproveButton } from "../approve-button";

export default async function TutorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tutorId = Number(id);
  if (isNaN(tutorId)) notFound();

  const sb = createAdminClient();
  const { data: tutor } = await sb
    .from("Tutor")
    .select(
      `id, bio, hourlyRate, rating, reviewCount, isApproved,
       user:User(id, name, email, isBanned),
       subjects:TutorSubject(subcategory:Subcategory(nameEn)),
       languages:TutorLanguage(language),
       documents:TutorDocument(id, type, url),
       reviews:Review(id, rating, comment, reviewer:User(name))`
    )
    .eq("id", tutorId)
    .eq("reviews.isHidden", false)
    .order("createdAt", { referencedTable: "reviews", ascending: false })
    .limit(5, { referencedTable: "reviews" })
    .single();

  if (!tutor) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <h2 className="text-2xl font-bold">Tutor #{tutor.id} — {(tutor.user as any)?.name}</h2>

      <Card>
        <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><strong>Email:</strong> {(tutor.user as any)?.email}</p>
          <p><strong>Bio:</strong> {tutor.bio}</p>
          <p><strong>Hourly Rate:</strong> ${tutor.hourlyRate ? Number(tutor.hourlyRate).toFixed(2) : "—"}</p>
          <p><strong>Rating:</strong> {tutor.rating ? Number(tutor.rating).toFixed(1) : "—"} ({tutor.reviewCount} reviews)</p>
          <p><strong>Languages:</strong> {(tutor.languages as any[])?.map((l: any) => l.language).join(", ")}</p>
          <p><strong>Subjects:</strong> {(tutor.subjects as any[])?.map((s: any) => s.subcategory?.nameEn).join(", ")}</p>
          <p><strong>Status:</strong>{" "}
            <Badge variant={tutor.isApproved ? "default" : "secondary"}>
              {tutor.isApproved ? "Approved" : "Pending"}
            </Badge>
          </p>
          <div className="flex gap-2 pt-2">
            <ApproveButton tutorId={tutor.id} isApproved={tutor.isApproved as boolean} />
            <BanButton userId={(tutor.user as any)?.id} isBanned={(tutor.user as any)?.isBanned} />
          </div>
        </CardContent>
      </Card>

      {tutor.documents.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Documents</CardTitle></CardHeader>
          <CardContent>
            <ul className="text-sm space-y-1">
              {(tutor.documents as any[])?.map((d: any) => (
                <li key={d.id}>
                  <a href={d.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {d.type} — {d.url.split("/").pop()}
                  </a>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Recent Reviews</CardTitle></CardHeader>
        <CardContent>
          {!(tutor.reviews as any[])?.length ? (
            <p className="text-sm text-gray-500">No reviews yet</p>
          ) : (
            <ul className="text-sm space-y-2">
              {(tutor.reviews as any[])?.map((r: any) => (
                <li key={r.id} className="border-b pb-2">
                  <strong>{r.reviewer?.name}</strong> — ⭐ {r.rating}
                  {r.comment && <p className="text-gray-600 mt-0.5">{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

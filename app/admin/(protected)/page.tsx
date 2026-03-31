import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createAdminClient } from "@/lib/supabase-server";

async function getStats() {
  const sb = createAdminClient();
  const [
    { count: users },
    { count: tutors },
    { count: bookings },
    { count: pendingTutors },
    { data: revenueRows },
  ] = await Promise.all([
    sb.from("User").select("*", { count: "exact", head: true }),
    sb.from("Tutor").select("*", { count: "exact", head: true }).eq("isApproved", true),
    sb.from("Booking").select("*", { count: "exact", head: true }),
    sb.from("Tutor").select("*", { count: "exact", head: true }).eq("isApproved", false),
    sb.from("Booking").select("totalPrice").eq("status", "CONFIRMED"),
  ]);

  const revenue = (revenueRows ?? []).reduce(
    (sum: number, row: any) => sum + Number(row.totalPrice ?? 0),
    0
  );

  return {
    users: users ?? 0,
    tutors: tutors ?? 0,
    bookings: bookings ?? 0,
    pendingTutors: pendingTutors ?? 0,
    revenue,
  };
}

export default async function AdminOverviewPage() {
  const stats = await getStats();

  const cards = [
    { title: "Total Users", value: stats.users },
    { title: "Active Tutors", value: stats.tutors },
    { title: "Total Bookings", value: stats.bookings },
    { title: "Pending Tutors", value: stats.pendingTutors, highlight: stats.pendingTutors > 0 },
    { title: "Confirmed Revenue", value: `$${Number(stats.revenue).toFixed(2)}` },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <Card key={card.title} className={card.highlight ? "border-orange-400" : ""}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                {card.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${card.highlight ? "text-orange-500" : ""}`}>
                {card.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

import { createAdminClient } from "@/lib/supabase-server";
import { SettingRow } from "./setting-row";

export default async function AdminSettingsPage() {
  const sb = createAdminClient();
  const { data: rawSettings } = await sb
    .from("AppSetting")
    .select("key, value, description")
    .order("key", { ascending: true });
  const settings = rawSettings ?? [];

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">App Settings</h2>

      <div className="rounded-md border bg-white divide-y">
        {settings.length === 0 ? (
          <p className="p-4 text-sm text-gray-500">No settings configured yet. Run the seed file to populate defaults.</p>
        ) : (
          settings.map((s) => (
            <SettingRow key={s.key} settingKey={s.key} value={s.value} description={s.description ?? undefined} />
          ))
        )}
      </div>
    </div>
  );
}

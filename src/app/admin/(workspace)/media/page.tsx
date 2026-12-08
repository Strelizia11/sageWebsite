import { requireAdminPage as requireAdmin } from "@/lib/supabase/server";
import { MediaLibrary } from "@/components/admin/media-library";
import { Pagination } from "@/components/ui";
import { parsePage, loadPage } from "@/lib/domain";
export default async function Media({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const p = await searchParams;
  const { db } = await requireAdmin();
  const { data, error, count, page } = await loadPage(
    db
      .from("media_assets")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false }),
    parsePage(p.page),
  );
  if (error) throw error;
  return (
    <>
      <MediaLibrary assets={data || []} />
      <Pagination page={page} total={count || 0} params={p} />
    </>
  );
}

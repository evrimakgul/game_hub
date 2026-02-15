import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Params = { campaignId: string };

export default async function CampaignRedirectPage({
  params
}: {
  params: Promise<Params>;
}) {
  const { campaignId } = await params;
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: membership } = await supabase
    .from("campaign_members")
    .select("user_id")
    .eq("campaign_id", campaignId)
    .eq("user_id", user.id)
    .single();

  if (!membership) {
    redirect("/campaigns");
  }

  const { data: channel } = await supabase
    .from("channels")
    .select("id")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: true })
    .limit(1)
    .single();

  if (!channel) {
    redirect("/campaigns");
  }

  redirect(`/campaigns/${campaignId}/channels/${channel.id}`);
}

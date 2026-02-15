import Link from "next/link";
import { redirect } from "next/navigation";
import { createCampaign } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";

type CampaignRow = {
  campaign: {
    id: string;
    name: string;
    created_at: string;
  } | null;
};

export default async function CampaignsPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data } = await supabase
    .from("campaign_members")
    .select("campaign:campaigns(id,name,created_at)")
    .eq("user_id", user.id)
    .order("created_at", { referencedTable: "campaigns", ascending: false });

  const campaigns = ((data ?? []) as CampaignRow[])
    .map((row) => row.campaign)
    .filter(Boolean) as { id: string; name: string; created_at: string }[];

  return (
    <section className="stack">
      <div className="card stack">
        <h1>Campaigns</h1>
        <form action={createCampaign} className="row">
          <input
            name="name"
            type="text"
            placeholder="New campaign name"
            required
          />
          <button type="submit">Create</button>
        </form>
      </div>

      <div className="card stack">
        {campaigns.length === 0 ? (
          <p className="muted">No campaigns yet.</p>
        ) : (
          campaigns.map((campaign) => (
            <Link key={campaign.id} href={`/campaigns/${campaign.id}`}>
              {campaign.name}
            </Link>
          ))
        )}
      </div>
    </section>
  );
}

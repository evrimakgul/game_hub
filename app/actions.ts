"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatBreakdown, parseAndRoll } from "@/lib/dice";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}

export async function signOut() {
  const { supabase } = await requireUser();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function createCampaign(formData: FormData) {
  const { supabase, user } = await requireUser();
  const name = String(formData.get("name") ?? "").trim();

  if (!name) {
    throw new Error("Campaign name is required.");
  }

  const { data: campaign, error: campaignError } = await supabase
    .from("campaigns")
    .insert({ name, owner_id: user.id })
    .select("id")
    .single();

  if (campaignError || !campaign) {
    throw new Error(campaignError?.message ?? "Could not create campaign.");
  }

  await supabase.from("campaign_members").insert({
    campaign_id: campaign.id,
    user_id: user.id,
    role: "dm"
  });

  await supabase.from("channels").insert([
    { campaign_id: campaign.id, name: "general", type: "public" },
    { campaign_id: campaign.id, name: "ooc", type: "public" },
    { campaign_id: campaign.id, name: "dm", type: "dm" }
  ]);

  revalidatePath("/campaigns");
  redirect(`/campaigns/${campaign.id}`);
}

export async function sendMessage(formData: FormData) {
  const { supabase, user } = await requireUser();
  const channelId = String(formData.get("channelId") ?? "");
  const campaignId = String(formData.get("campaignId") ?? "");
  const content = String(formData.get("content") ?? "").trim();

  if (!channelId || !campaignId || !content) {
    throw new Error("Channel, campaign, and content are required.");
  }

  const { data: membership } = await supabase
    .from("campaign_members")
    .select("user_id")
    .eq("campaign_id", campaignId)
    .eq("user_id", user.id)
    .single();

  if (!membership) {
    throw new Error("Not a campaign member.");
  }

  let contentMd = content;
  let metaJson: Record<string, unknown> | null = null;

  if (content.toLowerCase().startsWith("/roll ")) {
    const formula = content.slice(6).trim();
    const breakdown = parseAndRoll(formula);

    const { data: roll, error: rollError } = await supabase
      .from("dice_rolls")
      .insert({
        campaign_id: campaignId,
        channel_id: channelId,
        roller_id: user.id,
        formula: breakdown.formula,
        result_json: breakdown
      })
      .select("id")
      .single();

    if (rollError) {
      throw new Error(rollError.message);
    }

    contentMd = `🎲 ${formatBreakdown(breakdown)}`;
    metaJson = { kind: "dice_roll", roll_id: roll.id, breakdown };
  }

  const { error: messageError } = await supabase.from("messages").insert({
    channel_id: channelId,
    campaign_id: campaignId,
    author_id: user.id,
    content_md: contentMd,
    meta_json: metaJson
  });

  if (messageError) {
    throw new Error(messageError.message);
  }

  revalidatePath(`/campaigns/${campaignId}/channels/${channelId}`);
}

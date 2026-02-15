import Link from "next/link";
import { redirect } from "next/navigation";
import { marked } from "marked";
import { sendMessage } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";

type Params = { campaignId: string; channelId: string };

type Channel = {
  id: string;
  name: string;
  type: string;
};

type Message = {
  id: string;
  author_id: string;
  content_md: string;
  created_at: string;
};

function MessageItem({ message }: { message: Message }) {
  const html = marked.parse(message.content_md, { async: false }) as string;
  const author = message.author_id.slice(0, 8);
  const time = new Date(message.created_at).toLocaleString();

  return (
    <article className="message">
      <div className="muted">
        <strong>{author}</strong> at {time}
      </div>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}

export default async function ChannelPage({
  params
}: {
  params: Promise<Params>;
}) {
  const { campaignId, channelId } = await params;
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

  const [{ data: campaign }, { data: channels }, { data: messages }] =
    await Promise.all([
      supabase.from("campaigns").select("id,name").eq("id", campaignId).single(),
      supabase
        .from("channels")
        .select("id,name,type")
        .eq("campaign_id", campaignId)
        .order("created_at", { ascending: true }),
      supabase
        .from("messages")
        .select("id,author_id,content_md,created_at")
        .eq("campaign_id", campaignId)
        .eq("channel_id", channelId)
        .order("created_at", { ascending: true })
    ]);

  if (!campaign) {
    redirect("/campaigns");
  }

  return (
    <section className="stack">
      <div className="row">
        <Link href="/campaigns">Campaigns</Link>
        <span className="muted">/</span>
        <strong>{campaign.name}</strong>
      </div>
      <div className="chat">
        <aside className="card stack">
          <h3>Channels</h3>
          {(channels ?? []).map((channel: Channel) => (
            <Link
              key={channel.id}
              href={`/campaigns/${campaignId}/channels/${channel.id}`}
            >
              {channel.id === channelId ? "• " : ""}
              #{channel.name}
              <span className="muted"> ({channel.type})</span>
            </Link>
          ))}
        </aside>
        <div className="card stack">
          <div className="messages">
            {(messages ?? []).map((message: Message) => (
              <MessageItem key={message.id} message={message} />
            ))}
            {(messages ?? []).length === 0 ? (
              <p className="muted">No messages yet.</p>
            ) : null}
          </div>
          <form action={sendMessage} className="stack">
            <input type="hidden" name="campaignId" value={campaignId} />
            <input type="hidden" name="channelId" value={channelId} />
            <textarea
              name="content"
              rows={3}
              placeholder="Write a message... Use /roll 1d20+5"
              required
            />
            <button type="submit">Send</button>
          </form>
        </div>
      </div>
    </section>
  );
}

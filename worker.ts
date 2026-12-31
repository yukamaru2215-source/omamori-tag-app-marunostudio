// Cloudflare Workers の入口。
// ふだんの表示は OpenNext が作った worker に任せ、
// 毎日1回だけ Supabase に軽く問い合わせて、無料プランの「使われていないので一時停止」を防ぐ。
// @ts-ignore: .open-next/worker.js は組み立て時に作られる
import { default as handler } from "./.open-next/worker.js";

type Env = {
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
};

export default {
  fetch: handler.fetch,
  async scheduled(_event: unknown, env: Env, ctx: { waitUntil(p: Promise<unknown>): void }) {
    if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;
    ctx.waitUntil(
      fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/tags?select=id&limit=1`, {
        headers: {
          apikey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
          Authorization: `Bearer ${env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
        },
      }).then((r) => console.log("supabase keepalive", r.status))
    );
  },
};

// @ts-ignore
export * from "./.open-next/worker.js";

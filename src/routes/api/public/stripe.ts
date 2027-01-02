import { createFileRoute } from "@tanstack/react-router";

// Obvestila iz Stripa. Naslov za nastavitve v Stripu: https://<domena>/api/public/stripe
export const Route = createFileRoute("/api/public/stripe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const S = await import("@/lib/stripe.server");
        const skrivnost = process.env.STRIPE_WEBHOOK_SECRET;
        if (!skrivnost) return new Response("Plačila niso nastavljena", { status: 503 });
        const telo = await request.text();
        if (!(await S.veljavenPodpis(telo, request.headers.get("stripe-signature"), skrivnost))) return new Response("Neveljaven podpis", { status: 400 });
        const d = JSON.parse(telo) as { type: string; data: { object: Record<string, unknown> & { id: string } } };
        try {
          const o = d.data.object;
          if (d.type === "checkout.session.completed" || d.type === "checkout.session.async_payment_succeeded") await S.uskladiNakup(o);
          else if (d.type.startsWith("customer.subscription.")) await S.uskladiNarocnino(o.id);
          else if (d.type === "charge.refunded") await S.uskladiVracilo(o);
        } catch (e) {
          console.error("Stripe obvestilo", d.type, e instanceof Error ? e.message : "napaka");
          return new Response("Napaka", { status: 500 }); // Stripe bo poskusil znova
        }
        return new Response("ok");
      },
    },
  },
});

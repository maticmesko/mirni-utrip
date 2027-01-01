import { createFileRoute } from "@tanstack/react-router";
import { Anketa } from "@/carify/Vstop";

export const Route = createFileRoute("/onboarding/")({
  ssr: false,
  head: () => ({ meta: [{ title: "Tvoj načrt – Carify" }] }),
  component: Anketa,
});

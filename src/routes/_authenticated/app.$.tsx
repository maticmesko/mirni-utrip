import { createFileRoute } from "@tanstack/react-router";
import { Podstran } from "@/carify/Aplikacija";

// Podstrani: library, journal, journal/new, journal/entry, profile, paywall, breathe, cara.
export const Route = createFileRoute("/_authenticated/app/$")({ component: Podstran });

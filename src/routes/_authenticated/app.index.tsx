import { createFileRoute } from "@tanstack/react-router";
import { Podstran } from "@/carify/Aplikacija";

export const Route = createFileRoute("/_authenticated/app/")({ component: Podstran });

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { hasActivePremium } from "@/lib/access";
import { mojKatalog } from "@/lib/katalog.functions";
import { useAccess } from "./use-access";

/** Vse vsebine v aplikaciji. Seznam pripravi strežnik; posnetke izda posebej. */
export function useContentItems() {
  const katalog = useServerFn(mojKatalog);
  const dostop = useAccess().data;
  // Ko se dostop spremeni (nakup, potek), seznam naložimo znova.
  const premium = !!dostop && (dostop.isAdmin || hasActivePremium(dostop.sub));
  return useQuery({
    queryKey: ["content-items", premium],
    queryFn: () => katalog(),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

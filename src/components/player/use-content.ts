import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CONTENT_COLUMNS, type ContentItem } from "@/lib/content";

/** Vse vsebine iz baze (javno berljiv seznam; posnetke izda strežnik). */
export function useContentItems() {
  return useQuery({
    queryKey: ["content-items"],
    queryFn: async (): Promise<ContentItem[]> => {
      const { data, error } = await supabase
        .from("content_items")
        .select(CONTENT_COLUMNS)
        .order("created_at", { ascending: false })
        .order("id")
        .limit(1000);
      if (error) throw error;
      return (data ?? []) as ContentItem[];
    },
    staleTime: 60_000,
  });
}

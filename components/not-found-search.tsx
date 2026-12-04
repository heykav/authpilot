"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { GuideCard } from "@/lib/catalog";
import { SearchBox } from "./search-box";

/** Search on the 404 page: library matches open their guide; anything else starts a live check on the home page. */
export function NotFoundSearch({ cards }: { cards: readonly GuideCard[] }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  return <SearchBox cards={cards} value={value} onChange={setValue} running={false} placeholder={`Search ${cards.length} guides or any app`} onSubmit={(v) => router.push(`/?investigate=${encodeURIComponent(v)}`)} />;
}

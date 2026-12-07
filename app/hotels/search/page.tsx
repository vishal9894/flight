import type { Metadata } from "next";
import HotelsResults from "./HotelsResults";

export const metadata: Metadata = {
  title: "Hotel Search - Paymm",
  description:
    "Find and book hotels worldwide with Paymm. Best prices on hotels, resorts, and accommodations.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function getValue(value: string | string[] | undefined, fallback: string) {
  return typeof value === "string" && value.trim() ? value : fallback;
}

export default async function HotelsSearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  return (
    <HotelsResults
      destination={getValue(params.destination, "Udaipur")}
      checkIn={getValue(params.checkIn, "")}
      checkOut={getValue(params.checkOut, "")}
      rooms={getValue(params.rooms, "1")}
      guests={getValue(params.guests, "2")}
    />
  );
}

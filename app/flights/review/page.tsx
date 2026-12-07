import FlightsDetails from "../search/FlightsDetails";
import type { ReviewSearchParams } from "../../types/flights";

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function FlightReviewPage({
  searchParams,
}: {
  searchParams: Promise<ReviewSearchParams>;
}) {
  const params = await searchParams;
  const passengerCount =
    Number(firstValue(params.passengers) || "1") +
    Number(firstValue(params.children) || "0") +
    Number(firstValue(params.infants) || "0");

  return (
    <FlightsDetails
      key={`${firstValue(params.traceId) ?? ""}:${firstValue(params.resultIndex) ?? ""}`}
      traceId={firstValue(params.traceId)}
      resultIndex={firstValue(params.resultIndex)}
      passengerCount={passengerCount}
    />
  );
}

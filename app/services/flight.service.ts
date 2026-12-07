
import api from "../lib/axios";
import type { FareQuoteRequest, FlightSearchRequest } from "../types/flights";

function formatDateForApi(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Invalid date format");
  }

  const parsed = new Date(`${date}T00:00:00Z`);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new Error("Invalid travel date");
  }

  const [year, month, day] = date.split("-");

  return `${day}${month}${year}`;
}

function mapTravelClass(travelClass: string): string {
  const classMap: Record<string, string> = {
    Economy: "e",
    "Premium Economy": "p",
    Business: "b",
    "First Class": "f",
  };

  return classMap[travelClass] || "e";
}

function mapTripType(tripType: string): number {
  if (tripType === "Round Trip") return 2;
  if (tripType === "Multi City") return 3;
  return 1;
}

export const searchFlight = async (
  params: FlightSearchRequest,
  signal?: AbortSignal
) => {
  const from = params.from.trim().toUpperCase();
  const to = params.to.trim().toUpperCase();

 

  

  const queryParams = {
    from,
    to,
    date: formatDateForApi(params.departure),
    adults: params.passengers,
    children: params.children ?? 0,
    infants: params.infants ?? 0,
    class: mapTravelClass(params.travelClass),
    journeyType: mapTripType(params.tripType),
    ...(params.multiCity ? { multiCity: params.multiCity } : {}),
  };

  const response = await api.get(
    "/flight/search",
    {
      params: queryParams,
      signal,
    }
  );

  return response.data;
};

export const getFlightFareQuote = async (
  params: FareQuoteRequest,
  signal?: AbortSignal
) => {
  const response = await api.post(
    "/flight/flights/fare-quote",
    params,
    { signal }
  );
  return response.data;
};

export const getFlightTerms = async (
  params: FareQuoteRequest,
  signal?: AbortSignal
) => {
  const response = await api.post(
    "/flight/flights/fare-rule",
    params,
    { signal }
  );
  return response.data;
};
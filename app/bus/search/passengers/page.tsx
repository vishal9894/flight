import Link from "next/link";
import { AlertCircle, Search } from "lucide-react";
import BusPassengerDetails from "../../BusPassengerDetails";
import type {
  BusPassengerTrip,
  PassengerSeat,
} from "../../BusPassengerDetails";
import { BUS_CITIES } from "../../../data/bus/busRoots";

type SearchParams = {
  from?: string | string[];
  to?: string | string[];
  departure?: string | string[];
  resultIndex?: string | string[];
  srdvIndex?: string | string[];
  busName?: string | string[];
  busType?: string | string[];
  departureTime?: string | string[];
  boardingId?: string | string[];
  boardingName?: string | string[];
  boardingTime?: string | string[];
  droppingId?: string | string[];
  droppingName?: string | string[];
  droppingTime?: string | string[];
  selectedSeats?: string | string[];
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function isValidDate(value: string) {
  if (!value) return false;
  const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
  if (!match) return false;
  const normalizedDate = match[1];
  const date = new Date(`${normalizedDate}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === normalizedDate;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parsePassengerSeats(value: string): PassengerSeat[] | null {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;

    const seats: PassengerSeat[] = [];
    for (const item of parsed) {
      if (!isRecord(item)) return null;
      const fare = Number(item.fare);
      if (
        typeof item.key !== "string" ||
        typeof item.name !== "string" ||
        (item.deck !== "Upper" && item.deck !== "Lower") ||
        !Number.isFinite(fare) ||
        fare < 0
      ) {
        return null;
      }
      seats.push({
        key: item.key,
        name: item.name,
        deck: item.deck,
        fare,
      });
    }

    return seats;
  } catch {
    return null;
  }
}

function makeChangeSeatsHref({
  from,
  to,
  departure,
  resultIndex,
  srdvIndex,
  boardingId,
  droppingId,
  selectedSeats,
}: {
  from: string;
  to: string;
  departure: string;
  resultIndex: string;
  srdvIndex: string;
  boardingId: string;
  droppingId: string;
  selectedSeats: PassengerSeat[];
}) {
  const params = new URLSearchParams({
    from,
    to,
    departure,
    resultIndex,
    srdvIndex,
    boardingId,
    droppingId,
    selectedSeats: JSON.stringify(selectedSeats.map((seat) => seat.key)),
  });
  return `/bus/search/seats?${params.toString()}`;
}

export default async function BusPassengersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const from = firstValue(params.from);
  const to = firstValue(params.to);
  const departure = firstValue(params.departure);
  const resultIndex = firstValue(params.resultIndex);
  const srdvIndex = firstValue(params.srdvIndex);
  const boardingId = firstValue(params.boardingId);
  const droppingId = firstValue(params.droppingId);
  const selectedSeats = parsePassengerSeats(
    firstValue(params.selectedSeats),
  );
  const fromCity = BUS_CITIES[from];
  const toCity = BUS_CITIES[to];
  const valid =
    !!fromCity &&
    !!toCity &&
    from !== to &&
    isValidDate(departure) &&
    !!resultIndex &&
    !!srdvIndex &&
    !!boardingId &&
    !!droppingId &&
    !!firstValue(params.boardingName) &&
    !!firstValue(params.droppingName) &&
    !!selectedSeats;
  const resultsHref = `/bus/search?${new URLSearchParams({
    from,
    to,
    departure,
  }).toString()}`;

  let trip: BusPassengerTrip | null = null;
  if (valid && selectedSeats && fromCity && toCity) {
    trip = {
      fromName: fromCity.name,
      toName: toCity.name,
      departureDate: departure,
      departureTime: firstValue(params.departureTime),
      busName: firstValue(params.busName) || "Bus operator",
      busType: firstValue(params.busType) || "Bus",
      boardingName: firstValue(params.boardingName),
      boardingTime: firstValue(params.boardingTime),
      droppingName: firstValue(params.droppingName),
      droppingTime: firstValue(params.droppingTime),
      selectedSeats,
      changeSeatsHref: makeChangeSeatsHref({
        from,
        to,
        departure,
        resultIndex,
        srdvIndex,
        boardingId,
        droppingId,
        selectedSeats,
      }),
    };
  }

  return trip ? (
    <BusPassengerDetails trip={trip} />
  ) : (
    <div className="min-h-[65vh] bg-[#F8F7FC] px-4 py-10 sm:px-6">
      <div
        role="alert"
        className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-6 text-sm text-red-700 shadow-sm"
      >
        <p className="flex items-center gap-2 font-bold">
          <AlertCircle size={17} />
          Passenger details need a valid seat selection
        </p>
        <p className="mt-2">
          Return to the bus results, select a bus and seats, then continue.
        </p>
        <Link
          href={resultsHref}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 font-bold text-white"
        >
          <Search size={14} />
          Back to bus results
        </Link>
      </div>
    </div>
  );
}

import Link from "next/link";
import { ArrowRight, Check, Search } from "lucide-react";
import BusSeatSelection from "../../BusSeatSelection";
import { BUS_CITIES } from "../../../data/bus/busRoots";
import type { BusSearchRequest } from "../../../types/bus";

type SearchParams = {
  from?: string | string[];
  to?: string | string[];
  departure?: string | string[];
  resultIndex?: string | string[];
  srdvIndex?: string | string[];
  selectedSeats?: string | string[];
  boardingId?: string | string[];
  droppingId?: string | string[];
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

function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function parseSelectedSeatKeys(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (key): key is string => typeof key === "string" && key.length > 0,
    );
  } catch {
    return [];
  }
}

function BookingProgress() {
  const steps = ["Search", "Seats", "Passengers", "Pay"];
  return (
    <nav
      aria-label="Booking progress"
      className="mb-5 flex items-center gap-2 overflow-x-auto text-xs font-semibold sm:gap-3"
    >
      {steps.map((step, index) => {
        const complete = index === 0;
        const active = index === 1;
        return (
          <div key={step} className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span
              aria-current={active ? "step" : undefined}
              className={`grid h-6 w-6 place-items-center rounded-full text-[11px] ${
                complete || active
                  ? "bg-brand text-white"
                  : "bg-[#EEEAF6] text-[#817A91]"
              }`}
            >
              {complete ? <Check size={13} /> : index + 1}
            </span>
            <span
              className={
                active ? "text-brand" : complete ? "text-[#29243A]" : "text-[#817A91]"
              }
            >
              {step}
            </span>
            {index < steps.length - 1 && (
              <span className="h-px w-5 bg-[#E3DDEE] sm:w-8" />
            )}
          </div>
        );
      })}
    </nav>
  );
}

export default async function BusSeatsPage({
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
  const selectedSeatKeys = parseSelectedSeatKeys(
    firstValue(params.selectedSeats),
  );
  const boardingId = firstValue(params.boardingId);
  const droppingId = firstValue(params.droppingId);
  const fromCity = BUS_CITIES[from];
  const toCity = BUS_CITIES[to];
  const valid =
    !!fromCity &&
    !!toCity &&
    from !== to &&
    isValidDate(departure) &&
    !!resultIndex &&
    !!srdvIndex;
  const resultsHref = `/bus/search?${new URLSearchParams({
    from,
    to,
    departure,
  }).toString()}`;
  const request: BusSearchRequest | null = valid
    ? {
        FromCityCode: fromCity.code,
        ToCityCode: toCity.code,
        DepartDate: departure,
      }
    : null;

  return (
    <div className="min-h-screen bg-[#F8F7FC] pb-12 pt-6 sm:pt-8">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6">
        <BookingProgress />
        <section className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEE8F6] bg-white px-4 py-4 shadow-sm sm:px-5">
          <div>
            <p className="text-xs font-semibold text-[#817A91]">Select your seats</p>
            <h1 className="mt-1 flex flex-wrap items-center gap-2 text-lg font-extrabold text-[#191526] sm:text-xl">
              <span>{fromCity?.name ?? from}</span>
              <ArrowRight size={17} className="text-brand" />
              <span>{toCity?.name ?? to}</span>
              {isValidDate(departure) && (
                <span className="rounded-full bg-[#F1E9FB] px-3 py-1.5 text-xs font-bold text-brand">
                  {formatDate(departure)}
                </span>
              )}
            </h1>
          </div>
          <Link
            href="/bus"
            className="shrink-0 font-bold text-brand hover:underline"
          >
            New search
          </Link>
        </section>

        {request && fromCity && toCity ? (
          <BusSeatSelection
            request={request}
            from={from}
            to={to}
            fromName={fromCity.name}
            toName={toCity.name}
            resultIndex={resultIndex}
            srdvIndex={srdvIndex}
            initialSelectedSeatKeys={selectedSeatKeys}
            initialBoardingId={boardingId}
            initialDroppingId={droppingId}
          />
        ) : (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
          >
            <p className="font-bold">We couldn&apos;t open this seat layout.</p>
            <p className="mt-1">
              Return to the bus results and choose a bus again.
            </p>
            <Link
              href={resultsHref}
              className="mt-3 inline-flex items-center gap-1 font-bold underline"
            >
              <Search size={14} />
              Back to bus results
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

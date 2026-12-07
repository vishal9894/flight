import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import BusSearchResults from "../BusSearchResults";
import { BUS_CITIES } from "../../data/bus/busRoots";
import type { BusSearchRequest } from "../../types/bus";

type SearchParams = {
  from?: string | string[];
  to?: string | string[];
  departure?: string | string[];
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
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default async function BusSearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const from = firstValue(params.from);
  const to = firstValue(params.to);
  const departure = firstValue(params.departure);
  const fromCity = BUS_CITIES[from];
  const toCity = BUS_CITIES[to];
  const isValidSearch =
    !!fromCity &&
    !!toCity &&
    from !== to &&
    isValidDate(departure);
  const request: BusSearchRequest | null = isValidSearch
    ? {
        FromCityCode: fromCity.code,
        ToCityCode: toCity.code,
        DepartDate: departure,
      }
    : null;
  const modifySearch = `/bus?${new URLSearchParams({
    from,
    to,
    departure,
  }).toString()}`;

  return (
    <div className="min-h-screen bg-[#F8F7FC] pb-12 pt-6 sm:pt-8">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6">
        <nav
          aria-label="Booking progress"
          className="mb-5 flex items-center gap-2 overflow-x-auto text-xs font-semibold sm:gap-3"
        >
          {["Search", "Seats", "Passengers", "Pay"].map((step, index) => (
            <div key={step} className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span
                aria-current={index === 0 ? "step" : undefined}
                className={`grid h-6 w-6 place-items-center rounded-full text-[11px] ${
                  index === 0
                    ? "bg-brand text-white"
                    : "bg-[#EEEAF6] text-[#817A91]"
                }`}
              >
                {index + 1}
              </span>
              <span className={index === 0 ? "text-brand" : "text-[#817A91]"}>
                {step}
              </span>
              {index < 3 && (
                <span className="h-px w-5 bg-[#E3DDEE] sm:w-8" />
              )}
            </div>
          ))}
          <Link
            href="/bus"
            className="ml-auto shrink-0 font-bold text-brand hover:underline"
          >
            New search
          </Link>
        </nav>

        <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EEE8F6] bg-white px-4 py-4 shadow-sm sm:px-5">
          <div className="flex min-w-0 items-center gap-2 text-lg font-extrabold text-[#191526] sm:text-xl">
            <span className="truncate">{fromCity?.name ?? from}</span>
            <ArrowRight size={17} className="shrink-0 text-brand" />
            <span className="truncate">{toCity?.name ?? to}</span>
          </div>
          <div className="flex items-center gap-2">
            {isValidDate(departure) && (
              <span className="rounded-full bg-[#F1E9FB] px-3 py-1.5 text-xs font-bold text-brand">
                {formatDate(departure)}
              </span>
            )}
            <Link
              href={modifySearch}
              className="rounded-full border border-[#E8E1F1] px-4 py-2 text-sm font-bold text-[#29243A] transition-colors hover:bg-[#F7F4FC]"
            >
              Modify
            </Link>
          </div>
        </section>

        {request && fromCity && toCity ? (
          <BusSearchResults
            request={request}
            from={from}
            to={to}
            fromName={fromCity.name}
            toName={toCity.name}
          />
        ) : (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
          >
            <p className="font-bold">We couldn&apos;t start this bus search.</p>
            <p className="mt-1">
              Check the cities and departure date, then search again.
            </p>
            <Link
              href="/bus"
              className="mt-3 inline-flex items-center gap-1 font-bold underline"
            >
              <Search size={14} />
              Search buses
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
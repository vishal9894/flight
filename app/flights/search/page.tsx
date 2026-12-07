"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { AIRPORT_MAP } from "../../data/airports";
import FlightSearchCard from "../../components/bookingCards/FlightCard";
import DropdownSelect from "../../components/DropdownSelect";
import type {
  FlightJourney,
  FlightOption,
  FlightResultCardProps,
  FlightSearchParams,
  ProcessedFlight,
  SearchParams,
  SortType,
} from "../../types/flights";

import {
  Plane,
  ArrowRight,
  SlidersHorizontal,
  Briefcase,
  ChevronDown,
  AlertCircle,
  SearchX,
  X,
} from "lucide-react";
import { searchFlight } from "@/app/services/flight.service";
import Image from "next/image";

const AIRLINE_COLORS: Record<string, string> = {
  "6E": "#007BFF",
  AI: "#E31E24",
  SG: "#FF6B00",
  QP: "#FF6F00",
  IX: "#E31E24",
  EK: "#D71921",
};

function formatTime(value: string): string {
  return value.match(/T(\d{2}:\d{2})/)?.[1] || "--:--";
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  return `${hours}h ${mins}m`;
}

function formatDate(date: string): string {
  if (!date) return "Select date";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

// Convert API response into UI data
function processFlightData(data: FlightOption[]): ProcessedFlight[] {
  const processed: ProcessedFlight[] = [];

  data.forEach((option) => {
    const outbound = option.flights?.outbound;

    if (!outbound?.segments?.length || !Array.isArray(option.fares)) {
      return;
    }

    const firstSegment = outbound.segments[0];
    const traceId = option.traceId || option.searchId;
    if (!traceId) return;

    const fares = option.fares
      .filter((fare) => Number.isFinite(fare.price?.total))
      .sort((a, b) => a.price.total - b.price.total);
    const fare = fares[0];
    if (!fare) return;
    processed.push({
      id: `${traceId}-${fare.resultIndex}`,
      traceId,
      airlineCode: firstSegment.airlineCode,
      airlineName: outbound.airlineName || firstSegment.airlineCode,
      outbound,
      inbound: option.flights.inbound,
      fare,
      fares,
      price: fare.price.total,
    });
  });

  return processed;
}

export default function FlightSearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [flights, setFlights] = useState<ProcessedFlight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInfo, setSearchInfo] = useState<FlightSearchParams | null>(null);

  const [sortBy, setSortBy] = useState<SortType>("recommended");

  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);

  const [selectedStops, setSelectedStops] = useState<number[]>([]);

  const [refundableOnly, setRefundableOnly] = useState(false);

  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [departurePeriods, setDeparturePeriods] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(10);
  const [retryCount, setRetryCount] = useState(0);
  const [openSearchModal, setOpenSearchModal] = useState(false);

  // Fetch flights from API
  useEffect(() => {
    const controller = new AbortController();

    const fetchFlights = async () => {
      try {
        setLoading(true);
        setError(null);
        setFlights([]);
        setVisibleCount(10);
        setSelectedAirlines([]);
        setSelectedStops([]);
        setRefundableOnly(false);
        setMaxPrice(null);
        setDeparturePeriods([]);

        const params = await searchParams;

        if (controller.signal.aborted) return;

        // Handle potential array values from searchParams
        const from = Array.isArray(params.from) ? params.from[0] : params.from;
        const to = Array.isArray(params.to) ? params.to[0] : params.to;
        const departure = Array.isArray(params.departure) ? params.departure[0] : params.departure;
        const returnDate = Array.isArray(params.returnDate) ? params.returnDate[0] : params.returnDate;
        const multiCity = Array.isArray(params.multiCity) ? params.multiCity[0] : params.multiCity;
        const tripType = Array.isArray(params.tripType) ? params.tripType[0] : params.tripType;
        const passengers = Array.isArray(params.passengers) ? params.passengers[0] : params.passengers;
        const children = Array.isArray(params.children) ? params.children[0] : params.children;
        const infants = Array.isArray(params.infants) ? params.infants[0] : params.infants;
        const travelClass = Array.isArray(params.travelClass) ? params.travelClass[0] : params.travelClass;
        const fareType = Array.isArray(params.fareType) ? params.fareType[0] : params.fareType;

        const flightParams: FlightSearchParams = {
          from: from || "DEL",
          to: to || "BOM",
          departure: departure || "",
          returnDate,
          multiCity,
          tripType: tripType || "One Way",
          passengers: Number(passengers || "1"),
          children: Number(children || "0"),
          infants: Number(infants || "0"),
          travelClass: travelClass || "Economy",
          fareType: fareType || "Regular",
        };

        setSearchInfo(flightParams);

        // Validate departure date is provided
        if (!departure) {
          throw new Error("Please select a departure date to search for flights.");
        }

        // Debug log
        console.log('Searching flights with params:', flightParams);

        // Call flight API service
        const data = await searchFlight(flightParams, controller.signal);

        if (controller.signal.aborted) return;

        console.log('Flight search response:', data);

        const processed = processFlightData(data);

        setFlights(processed);
      } catch (err: unknown) {
        if (controller.signal.aborted || axios.isCancel(err)) {
          return;
        }

        console.error('Flight search error:', err);

        if (axios.isAxiosError(err)) {
          const message = err.response?.data?.message;

          setError(
            typeof message === "string"
              ? message
              : err.response?.status === 401
                ? "Your session has expired. Please sign in again."
                : "Unable to fetch flights. Please try again.",
          );
        } else {
          setError(
            err instanceof Error ? err.message : "Something went wrong.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchFlights();

    return () => {
      controller.abort();
    };
  }, [searchParams, retryCount]);

  useEffect(() => {
    if (!openSearchModal) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenSearchModal(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [openSearchModal]);

  // Available airlines
  const airlines = useMemo(() => {
    const airlineMap = new Map<string, string>();

    flights.forEach((flight) => {
      airlineMap.set(flight.airlineCode, flight.airlineName);
    });

    return Array.from(airlineMap.entries());
  }, [flights]);

  // Filter and sort results
  const filteredFlights = useMemo(() => {
    const result = flights
      .map((flight) => {
        const fares = flight.fares.filter(
          (fare) =>
            (!refundableOnly || fare.isRefundable) &&
            (maxPrice === null || fare.price.total <= maxPrice),
        );
        return fares.length
          ? { ...flight, fares, fare: fares[0], price: fares[0].price.total }
          : null;
      })
      .filter((flight): flight is ProcessedFlight => flight !== null)
      .filter((flight) => {
        const airlineMatch =
          selectedAirlines.length === 0 ||
          selectedAirlines.includes(flight.airlineCode);

        const stopMatch =
          selectedStops.length === 0 ||
          selectedStops.includes(Math.min(flight.outbound.stops, 2));

        const refundableMatch = !refundableOnly || flight.fare.isRefundable;

        return (
          (departurePeriods.length === 0 ||
            departurePeriods.includes(
              departurePeriod(flight.outbound.segments[0].depTime),
            )) &&
          airlineMatch &&
          stopMatch &&
          refundableMatch
        );
      });

    return result.sort((a, b) => {
      switch (sortBy) {
        case "price-high":
          return b.price - a.price;

        case "departure":
          return a.outbound.segments[0].depTime.localeCompare(
            b.outbound.segments[0].depTime,
          );

        case "duration":
          return a.outbound.duration - b.outbound.duration;

        case "price-low":
          return a.price - b.price;
        default:
          return 0;
      }
    });
  }, [
    flights,
    selectedAirlines,
    selectedStops,
    refundableOnly,
    maxPrice,
    departurePeriods,
    sortBy,
  ]);

  const toggleAirline = (code: string) => {
    setVisibleCount(10);

    setSelectedAirlines((previous) =>
      previous.includes(code)
        ? previous.filter((item) => item !== code)
        : [...previous, code],
    );
  };

  const toggleStops = (stops: number) => {
    setVisibleCount(10);

    setSelectedStops((previous) =>
      previous.includes(stops)
        ? previous.filter((item) => item !== stops)
        : [...previous, stops],
    );
  };

  const prices = flights.flatMap((f) =>
    f.fares.map((fare) => fare.price.total),
  );
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const upperPrice = prices.length ? Math.max(...prices) : 0;
  const currency = flights[0]?.fare.price.currency || "INR";

  const clearFilters = () => {
    setMaxPrice(null);
    setDeparturePeriods([]);
    setSelectedAirlines([]);
    setSelectedStops([]);
    setRefundableOnly(false);
    setVisibleCount(10);
  };

  return (
    <main className="min-h-screen bg-[#F6F5FA]">
      {openSearchModal && searchInfo && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211832]/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setOpenSearchModal(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="modify-flight-search-title"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-[900px] overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-8"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="modify-flight-search-title"
                  className="text-xl font-bold text-[#191526]"
                >
                  Modify your search
                </h2>
                <p className="mt-1 text-sm text-[#696573]">
                  Update your route, dates or passenger details.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modify search"
                onClick={() => setOpenSearchModal(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#696573] transition-colors hover:bg-[#F7F5FA] hover:text-[#191526]"
              >
                <X size={20} />
              </button>
            </div>
            <FlightSearchCard
              initialSearch={searchInfo}
              onSearch={() => setOpenSearchModal(false)}
            />
          </section>
        </div>
      )}

      {searchInfo && (
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 pt-5 text-sm text-slate-600 lg:px-6">
          <span>
            {AIRPORT_MAP[searchInfo.from]?.city || searchInfo.from} →{" "}
            {AIRPORT_MAP[searchInfo.to]?.city || searchInfo.to} ·{" "}
            {formatDate(searchInfo.departure)}
            {searchInfo.returnDate
              ? ` · Return ${formatDate(searchInfo.returnDate)}`
              : ""}{" "}
            · {formatPassengerSummary(searchInfo)} · {searchInfo.travelClass}
          </span>
          <button
            onClick={() => setOpenSearchModal(true)}
            className="font-semibold text-[#620BD6] cursor-pointer"
          >
            Modify search
          </button>
        </div>
      )}
      {/* Results Layout */}
      <div className="mx-auto grid max-w-[1360px] gap-6 px-4 py-6 lg:grid-cols-[252px_minmax(0,1fr)] lg:px-6">
        {/* Filters Sidebar */}
        <aside className={`${showFilters ? "block" : "hidden"} lg:block`}>
          <div className="rounded-2xl border border-[#EAE7EF] bg-white p-5 lg:sticky lg:top-24">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#191526]">Filters</h2>

              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-[#620BD6]"
              >
                Reset
              </button>

              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setShowFilters(false)}
                className="lg:hidden"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mb-5 border-y border-slate-100 py-5">
              <h3 className="mb-4 text-xs font-semibold uppercase text-slate-500">
                Max price
              </h3>
              <input
                aria-label="Maximum fare price"
                type="range"
                min={minPrice}
                max={upperPrice}
                step={1}
                disabled={minPrice === upperPrice}
                value={maxPrice ?? upperPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setVisibleCount(10);
                }}
                className="w-full accent-[#620BD6]"
              />
              <div className="mt-2 flex justify-between text-xs font-semibold">
                <span>{formatPrice(minPrice, currency)}</span>
                <span>{formatPrice(maxPrice ?? upperPrice, currency)}</span>
              </div>
            </div>
            {/* Stops Filter */}
            <div className="border-b border-[#EAE7EF] pb-5">
              <h3 className="mb-4 text-sm font-bold text-[#191526]">Stops</h3>

              <div className="space-y-3">
                {[
                  { label: "Non-stop", value: 0 },
                  { label: "1 Stop", value: 1 },
                  { label: "2+ Stops", value: 2 },
                ].map((item) => (
                  <label
                    key={item.value}
                    className="flex cursor-pointer items-center gap-3 text-sm text-[#514B60]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedStops.includes(item.value)}
                      onChange={() => toggleStops(item.value)}
                      className="h-4 w-4 accent-[#620BD6]"
                    />

                    {item.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="border-b border-slate-100 py-5">
              <h3 className="mb-3 text-sm font-bold uppercase">
                Departure time
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {["Morning", "Afternoon", "Evening", "Night"].map((period) => (
                  <button
                    key={period}
                    type="button"
                    aria-pressed={departurePeriods.includes(period)}
                    onClick={() => {
                      setDeparturePeriods((old) =>
                        old.includes(period)
                          ? old.filter((p) => p !== period)
                          : [...old, period],
                      );
                      setVisibleCount(10);
                    }}
                    className={`rounded-lg border px-2 py-2 text-xs font-medium ${departurePeriods.includes(period) ? "border-[#620BD6] bg-[#F1E8FF] text-[#620BD6]" : "border-slate-200 text-slate-600"}`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
            {/* Airline Filter */}
            <div className="border-b border-[#EAE7EF] py-5">
              <h3 className="mb-4 text-sm font-bold text-[#191526]">
                Airlines
              </h3>

              <div className="space-y-3">
                {airlines.map(([code, name]) => (
                  <label
                    key={code}
                    className="flex cursor-pointer items-center gap-3 text-sm text-[#514B60]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedAirlines.includes(code)}
                      onChange={() => toggleAirline(code)}
                      className="h-4 w-4 accent-[#620BD6]"
                    />

                    {name}
                  </label>
                ))}

                {!airlines.length && (
                  <p className="text-xs text-gray-400">
                    Airlines will appear after search.
                  </p>
                )}
              </div>
            </div>

            {/* Refundable Filter */}
            <div className="pt-5">
              <h3 className="mb-4 text-sm font-bold text-[#191526]">
                Fare type
              </h3>

              <label className="flex cursor-pointer items-center gap-3 text-sm text-[#514B60]">
                <input
                  type="checkbox"
                  checked={refundableOnly}
                  onChange={(e) => {
                    setRefundableOnly(e.target.checked);
                    setVisibleCount(10);
                  }}
                  className="h-4 w-4 accent-[#620BD6]"
                />
                Refundable fares
              </label>
            </div>
          </div>
        </aside>

        {/* Flight Results */}
        <section className="min-w-0">
          {/* Sorting */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#191526]">
                {loading
                  ? "Finding flights"
                  : `Found ${filteredFlights.length} flights`}
              </h2>

              <p className="mt-1 text-sm text-[#696573]">
                {loading
                  ? "Searching for flights..."
                  : "Prices include taxes and fees"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 rounded-xl border border-[#EAE7EF] bg-white px-4 py-2.5 text-sm font-medium lg:hidden"
              >
                <SlidersHorizontal size={16} />
                Filters
              </button>

              <DropdownSelect
                label="Sort flights"
                value={sortBy}
                options={[
                  { value: "recommended", label: "Recommended" },
                  { value: "price-low", label: "Price: Low to High" },
                  { value: "price-high", label: "Price: High to Low" },
                  { value: "departure", label: "Earliest Departure" },
                  { value: "duration", label: "Shortest Duration" },
                ]}
                onChange={(value) => {
                  setSortBy(value as SortType);
                  setVisibleCount(10);
                }}
                containerClassName="w-auto"
                className="h-[42px] w-auto min-w-[190px] border-[#EAE7EF] bg-white py-2.5 pl-4 pr-3 text-sm font-medium"
              />
            </div>
          </div>

          {/* Loading Skeleton */}
          {loading && (
            <div
              role="status"
              aria-label="Loading flight results"
              className="space-y-4"
            >
              <span className="sr-only">Finding available flights...</span>

              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-2xl border border-[#EAE7EF] bg-white p-6"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-gray-200" />

                    <div className="flex-1 space-y-3">
                      <div className="h-4 w-32 rounded bg-gray-200" />
                      <div className="h-3 w-24 rounded bg-gray-100" />
                    </div>

                    <div className="h-8 w-24 rounded bg-gray-200" />
                  </div>

                  <div className="mt-6 h-12 rounded-xl bg-gray-100" />
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {/* {!loading && error && (
            <div
              role="alert"
              className="rounded-2xl border border-[#EAE7EF] bg-white px-6 py-16 text-center"
            >
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
                <AlertCircle size={30} />
              </div>

              <h3 className="text-xl font-bold text-[#191526]">
                Unable to load flights
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-[#696573]">
                {error}
              </p>

              <button
                type="button"
                onClick={() => setRetryCount((previous) => previous + 1)}
                className="mt-6 rounded-xl bg-[#620BD6] px-6 py-3 text-sm font-bold text-white"
              >
                Try Again
              </button>
            </div>
          )} */}

          {/* Empty State */}
          {!loading && !error && filteredFlights.length === 0 && (
            <div className="rounded-2xl border border-[#EAE7EF] bg-white px-6 py-16 text-center">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#620BD6]/10 text-[#620BD6]">
                <SearchX size={36} strokeWidth={1.5} />
              </div>

              <h3 className="text-xl font-bold text-[#191526]">
                No flights found
              </h3>

              <p className="mt-2 text-sm text-[#696573]">
                Try changing your filters, route or travel dates.
              </p>

              {flights.length > 0 ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 rounded-xl bg-[#620BD6] px-6 py-3 text-sm font-bold text-white"
                >
                  Clear Filters
                </button>
              ) : (
                <Link
                  href="/"
                  prefetch={false}
                  className="mt-6 inline-flex rounded-xl bg-[#620BD6] px-6 py-3 text-sm font-bold text-white"
                >
                  Search Again
                </Link>
              )}
            </div>
          )}

          {/* Flight Cards */}
          {!loading && !error && (
            <div className="space-y-4">
              {filteredFlights.slice(0, visibleCount).map((flight) => (
                <FlightCard
                  key={flight.id}
                  flight={flight}
                  searchInfo={searchInfo ?? undefined}
                />
              ))}

              {visibleCount < filteredFlights.length && (
                <div className="pt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((previous) => previous + 10)}
                    className="rounded-xl border border-[#620BD6] bg-white px-8 py-3 text-sm font-semibold text-[#620BD6] transition-colors hover:bg-[#620BD6]/5"
                  >
                    Load More Flights
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function departurePeriod(time: string) {
  const hour = Number(formatTime(time).slice(0, 2));
  return hour >= 6 && hour < 12
    ? "Morning"
    : hour >= 12 && hour < 18
      ? "Afternoon"
      : hour >= 18 && hour < 24
        ? "Evening"
        : "Night";
}

function formatPassengerSummary(searchInfo: FlightSearchParams) {
  const counts = [
    `${searchInfo.passengers} adult${searchInfo.passengers === 1 ? "" : "s"}`,
    searchInfo.children ? `${searchInfo.children} children` : undefined,
    searchInfo.infants
      ? `${searchInfo.infants} infant${searchInfo.infants === 1 ? "" : "s"}`
      : undefined,
  ];
  return counts.filter(Boolean).join(", ");
}

function JourneySummary({ journey }: { journey: FlightJourney }) {
  const first = journey.segments[0];
  const last = journey.segments[journey.segments.length - 1];
  if (!first || !last) return null;
  const layover = journey.segments.reduce(
    (sum, segment) => sum + (segment.layoverTime || 0),
    0,
  );
  return (
    <div className="grid grid-cols-[1fr_1.4fr_1fr] items-center gap-3 text-center">
      <div>
        <p className="text-2xl font-extrabold tracking-tight text-slate-900">
          {formatTime(first.depTime)}
        </p>
        <p className="mt-1 text-xs font-medium text-slate-500">
          {first.origin}
        </p>
      </div>
      <div className="space-y-1 text-xs">
        <p className="font-medium uppercase text-slate-500">
          {formatDuration(journey.duration)}
        </p>
        <div className="relative mx-auto my-2 h-px w-full bg-slate-200">
          <Plane
            size={14}
            className="absolute -right-1 -top-1.5 text-[#620BD6]"
          />
          {journey.stops > 0 && (
            <span className="absolute left-1/2 -top-[3px] h-2 w-2 rounded-full border border-slate-400 bg-white" />
          )}
        </div>
        <p className="text-slate-700">
          {journey.stops
            ? `${journey.stops} stop${journey.stops > 1 ? "s" : ""} via ${journey.segments
                .slice(1)
                .map((s) => s.originCity)
                .join(", ")}`
            : "Non-stop"}
        </p>
        {layover > 0 && (
          <p className="font-medium text-amber-700">
            Layover: {formatDuration(layover)}
          </p>
        )}
      </div>
      <div>
        <p className="text-2xl font-extrabold tracking-tight text-slate-900">
          {formatTime(last.arrTime)}
        </p>
        <p className="mt-1 text-xs font-medium text-slate-500">
          {last.destination}
        </p>
        {first.depTime.slice(0, 10) !== last.arrTime.slice(0, 10) && (
          <p className="text-[11px] text-amber-700">
            {formatDate(last.arrTime.slice(0, 10))}
          </p>
        )}
      </div>
    </div>
  );
}

function Itinerary({
  journey,
  label,
}: {
  journey: FlightJourney;
  label: string;
}) {
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </h4>
      {journey.segments.map((segment, index) => (
        <div key={`${segment.flightNumber}-${index}`}>
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="relative space-y-6 border-l border-slate-200 pl-5 text-sm">
                <div className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-slate-800 ring-4 ring-slate-100" />
                  <p className="font-bold">
                    {formatTime(segment.depTime)}{" "}
                    <span className="mx-1 text-slate-300">·</span>{" "}
                    {segment.originCity} ({segment.origin})
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(segment.depTime.slice(0, 10))}
                  </p>
                </div>
                <div className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border border-slate-600 bg-white" />
                  <p className="font-bold">
                    {formatTime(segment.arrTime)}{" "}
                    <span className="mx-1 text-slate-300">·</span>{" "}
                    {segment.destinationCity} ({segment.destination})
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(segment.arrTime.slice(0, 10))}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right text-xs">
                <p className="font-semibold">
                  {segment.airlineCode}-{segment.flightNumber}
                </p>
                <p className="mt-1 text-slate-500">
                  {formatDuration(segment.duration)}
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <Briefcase size={13} /> Check-in:{" "}
                {segment.baggage || "See fare allowance"}
              </span>
              <span className="flex items-center gap-1.5">
                <Briefcase size={13} /> Cabin:{" "}
                {segment.cabinBaggage || "Not specified"}
              </span>
            </div>
          </div>
          {index < journey.segments.length - 1 && segment.layoverTime > 0 && (
            <div className="flex justify-center py-4">
              <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-600">
                Layover: {formatDuration(segment.layoverTime)} ·{" "}
                {segment.destinationCity}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function FlightCard({ flight, searchInfo }: FlightResultCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(flight.fare.resultIndex);
  const fare =
    flight.fares.find((f) => f.resultIndex === selected) || flight.fare;
  const money = (value: number) => formatPrice(value, fare.price.currency);
  const bookingParams = new URLSearchParams({
    traceId: flight.traceId,
    resultIndex: fare.resultIndex,
  });
  if (searchInfo) {
    bookingParams.set("passengers", String(searchInfo.passengers));
    bookingParams.set("children", String(searchInfo.children ?? 0));
    bookingParams.set("infants", String(searchInfo.infants ?? 0));
  }
  return (
    <article className="overflow-hidden rounded-3xl border border-white bg-white shadow-[0_3px_18px_rgba(30,20,60,0.035)]">
      <div className="grid items-center gap-5 p-5 sm:p-6 xl:grid-cols-[175px_minmax(0,1fr)_140px]">
        <div className="flex items-center gap-3">
          <div className=" bg-gray-200 flex h-10 w-10 items-center justify-center rounded-lg p-2">
            <Image
              src={`https://cdn.jsdelivr.net/gh/spydogenesis/airlines-logo@latest/airlines-logo/200x200_v2/${flight.outbound.segments[0].airlineCode}.png`}
              alt={flight.outbound.airlineName}
              width={40}
              height={40}
              className="rounded-lg object-contain"
            />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {flight.airlineName}
            </h3>
            <p className="mt-1 text-[11px] text-slate-500">
              {flight.outbound.segments
                .map((s) => `${s.airlineCode}-${s.flightNumber}`)
                .join(", ")}
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <JourneySummary journey={flight.outbound} />
          {flight.inbound && (
            <div className="border-t border-slate-100 pt-3">
              <p className="mb-2 text-xs font-semibold text-[#620BD6]">
                Return
              </p>
              <JourneySummary journey={flight.inbound} />
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 xl:block xl:text-right">
          <div>
            <p className="text-2xl font-extrabold tracking-tight text-slate-900">
              {money(fare.price.total)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {fare.isRefundable ? "Refundable fare" : "Non-refundable fare"}
            </p>
          </div>
          <Link
            prefetch={false}
            href={`/flights/review?${bookingParams.toString()}`}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#620BD6] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5008B1]"
          >
            Book <ArrowRight size={15} />
          </Link>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs sm:px-6">
        <span className="text-slate-500">
          {flight.fares.length} fare option
          {flight.fares.length !== 1 ? "s" : ""}
        </span>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-1 font-semibold text-[#620BD6]"
        >
          {expanded ? "Hide details" : "Flight details"}
          <ChevronDown size={15} className={expanded ? "rotate-180" : ""} />
        </button>
      </div>
      {expanded && (
        <div className="grid gap-6 border-t border-slate-100 bg-[#F8F9FB] p-5 sm:p-6 lg:grid-cols-[minmax(0,2fr)_minmax(220px,1fr)]">
          <div className="space-y-5">
            <Itinerary journey={flight.outbound} label="Flight itinerary" />
            {flight.inbound && (
              <Itinerary journey={flight.inbound} label="Return itinerary" />
            )}
          </div>
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Fare breakdown
            </h4>
            <div className="space-y-3 rounded-2xl border border-slate-100 bg-white p-5 text-sm shadow-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Base fare</span>
                <strong>{money(fare.price.base)}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Taxes & fees</span>
                <strong>{money(fare.price.tax)}</strong>
              </div>
              <div className="flex justify-between gap-2 border-t border-slate-100 pt-3 font-bold">
                <span>Total</span>
                <span>{money(fare.price.total)}</span>
              </div>
            </div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Choose fare
            </h4>
            <div className="space-y-2">
              {flight.fares.map((f, i) => (
                <label
                  key={f.resultIndex}
                  className={`block cursor-pointer rounded-xl border bg-white p-3 text-xs ${fare.resultIndex === f.resultIndex ? "border-[#620BD6] ring-1 ring-[#620BD6]" : "border-slate-200"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="radio"
                      name={`fare-${flight.id}`}
                      checked={fare.resultIndex === f.resultIndex}
                      onChange={() => setSelected(f.resultIndex)}
                      className="accent-[#620BD6]"
                    />
                    <span className="flex-1 font-semibold">Fare {i + 1}</span>
                    <strong>
                      {formatPrice(f.price.total, f.price.currency)}
                    </strong>
                  </div>
                  <p className="mt-2 text-slate-600">
                    Check-in: {f.baggage || "Not specified"} · Cabin:{" "}
                    {f.cabinBaggage || "Not specified"}
                  </p>
                  <p className="mt-1 text-slate-500">
                    {f.isRefundable ? "Refundable" : "Non-refundable"}
                  </p>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

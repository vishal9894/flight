"use client";

import { FormEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { Airport, FlightCardProps, MultiCitySegment } from "../../types/flights";
import {
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  MapPin,
} from "lucide-react";
import { AIRPORT_MAP } from "../../data/airports";
import DropdownSelect from "../DropdownSelect";
import DatePickerModal from "../DatePickerModal";

const FARE_TYPES = ["Regular", "Student", "Senior citizen", "Armed forces"];
const MAX_PASSENGERS = 9;
const MAX_RECENT_SEARCHES = 5;
const RECENT_SEARCHES_STORAGE_KEY = "paymm:recent-flight-searches";
const STORAGE_READ_ERROR = "__paymm_recent_search_storage_error__";

type RecentSearch = {
  label: string;
  query: string;
};

const DOMESTIC_CODES = new Set([
  "DEL", "BOM", "BLR", "HYD", "MAA", "CCU", "AMD", "PNQ", "GOI", "JAI",
  "SXR", "COK", "TRV", "IXC", "ATQ", "LKO", "VNS", "PAT", "BBI", "GAU",
  "IXB", "UDR", "JDH", "IXZ", "BDQ", "NAG", "IDR", "CJB", "IXE", "VTZ",
  "BHO", "RPR", "IXM",
]);

const AIRPORTS: Airport[] = Object.entries(AIRPORT_MAP).map(([code, airport]) => ({
  code,
  city: airport.city,
  name: airport.name,
  country: DOMESTIC_CODES.has(code) ? "India" : "International",
}));

const AIRPORT_OPTIONS = AIRPORTS.map((airport) => ({
  value: airport.code,
  label: airport.city,
  description: `${airport.name}, ${airport.country}`,
  meta: airport.code,
}));

function getToday() {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getDateOffset(base: string, days: number) {
  const date = new Date(`${base || getToday()}T00:00:00`);
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function isRecentSearch(value: unknown): value is RecentSearch {
  if (!value || typeof value !== "object") return false;
  const search = value as Record<string, unknown>;
  return typeof search.label === "string" && typeof search.query === "string";
}

function subscribeToRecentSearches(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(RECENT_SEARCHES_STORAGE_KEY, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(RECENT_SEARCHES_STORAGE_KEY, onChange);
  };
}

function getRecentSearchesSnapshot() {
  try {
    return window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY) ?? "[]";
  } catch {
    return STORAGE_READ_ERROR;
  }
}

function getServerRecentSearchesSnapshot() {
  return "[]";
}

function parseRecentSearches(snapshot: string) {
  if (snapshot === STORAGE_READ_ERROR) {
    return {
      searches: [] as RecentSearch[],
      error: "Recent searches could not be loaded from this device.",
    };
  }

  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (!Array.isArray(parsed)) {
      throw new Error("Stored recent searches are not a list.");
    }

    return {
      searches: parsed.filter(isRecentSearch).slice(0, MAX_RECENT_SEARCHES),
      error: "",
    };
  } catch {
    return {
      searches: [] as RecentSearch[],
      error: "Recent searches could not be loaded from this device.",
    };
  }
}

function getRecentSearchLabel(params: URLSearchParams) {
  const fromCode = params.get("from") ?? "";
  const toCode = params.get("to") ?? "";
  const fromCity = AIRPORT_MAP[fromCode]?.city ?? fromCode;
  const toCity = AIRPORT_MAP[toCode]?.city ?? toCode;
  const departure = params.get("departure");
  const returnDate = params.get("returnDate");
  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
    });
  const dates = departure
    ? `${formatDate(departure)}${returnDate ? ` – ${formatDate(returnDate)}` : ""}`
    : "";
  const tripType = params.get("tripType");

  return [
    `${fromCity} → ${toCity}`,
    dates,
    tripType === "Multi City" ? "Multi-city" : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <DropdownSelect
      label={label}
      value={value}
      options={options}
      onChange={onChange}
      containerClassName="w-auto"
      className="!h-10 !w-[140px] !rounded-full !justify-between border-[#E5E1EB] bg-[#F7F5FA] px-3 py-0 text-xs"
    />
  );
}

function CityField({
  label,
  airport,
  onChange,
}: {
  label: string;
  airport: Airport;
  onChange: (airport: Airport) => void;
}) {
  return (
    <div className="relative flex min-h-[92px] min-w-0 cursor-pointer flex-col justify-center rounded-2xl border border-[#E5E1EB] bg-[#F7F5FA] px-4 py-3 transition-colors hover:border-brand/40 focus-within:border-brand">
      <span className="flex items-center gap-1 text-xs font-semibold uppercase text-[#92909F]">
        <MapPin size={13} />
        {label}
      </span>
      <DropdownSelect
        label={label}
        value={airport.code}
        options={AIRPORT_OPTIONS}
        searchable
        modal
        modalTitle={`Select ${label} airport`}
        optionIcon="plane"
        searchPlaceholder="Search city or airport"
        onChange={(code) => {
          const selected = AIRPORTS.find((item) => item.code === code);
          if (selected) onChange(selected);
        }}
        containerClassName="w-full"
        className="!h-auto !min-h-0 !justify-start !gap-1 !rounded-none !border-0 !bg-transparent !px-0 !py-0 !text-xl !font-extrabold !leading-tight !tracking-tight !text-[#191526] !shadow-none !ring-0 sm:!text-2xl"
      />
      <span className="truncate text-xs text-[#696573]">
        {airport.code}, {airport.country}
      </span>
    </div>
  );
}

function DateField({
  label,
  value,
  min,
  onChange,
}: {
  label: string;
  value: string;
  min: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex min-h-[92px] min-w-0 flex-col justify-center rounded-2xl border border-[#E5E1EB] bg-[#F7F5FA] px-4 py-3 focus-within:border-brand">
      <span className="flex items-center gap-1 text-xs font-semibold uppercase text-[#92909F]">
        <CalendarDays size={13} />
        {label}
      </span>
      <DatePickerModal
        label={label}
        value={value}
        min={min}
        required
        onChange={onChange}
        className="mt-1 min-h-8 w-full min-w-0 cursor-pointer bg-transparent text-lg font-extrabold text-[#191526] outline-none sm:text-xl"
      />
    </div>
  );
}


export default function FlightCard({ initialSearch, onSearch }: FlightCardProps) {
  const router = useRouter();
  const [tripType, setTripType] = useState(initialSearch?.tripType ?? "One Way");
  const [passengers, setPassengers] = useState(() =>
    Math.min(MAX_PASSENGERS, Math.max(1, initialSearch?.passengers ?? 1))
  );
  const [children, setChildren] = useState(() =>
    Math.min(
      MAX_PASSENGERS - passengers,
      Math.max(0, initialSearch?.children ?? 0),
    )
  );
  const [infants, setInfants] = useState(() =>
    Math.min(
      passengers,
      MAX_PASSENGERS - passengers - children,
      Math.max(0, initialSearch?.infants ?? 0),
    )
  );
  const [passengerMenuOpen, setPassengerMenuOpen] = useState(false);
  const passengerPickerRef = useRef<HTMLDivElement>(null);
  const [travelClass, setTravelClass] = useState(initialSearch?.travelClass ?? "Economy");
  const [from, setFrom] = useState(
    () => AIRPORTS.find((item) => item.code === initialSearch?.from) ??
      AIRPORTS.find((item) => item.code === "DEL")!
  );
  const [to, setTo] = useState(
    () => AIRPORTS.find((item) => item.code === initialSearch?.to) ??
      AIRPORTS.find((item) => item.code === "DXB")!
  );
  const [departure, setDeparture] = useState(
    () => initialSearch?.departure || getToday()
  );
  const [returnDate, setReturnDate] = useState(() => {
    if (initialSearch?.returnDate) return initialSearch.returnDate;
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  });
  const [fareType, setFareType] = useState(initialSearch?.fareType ?? "Regular");
  const recentSearchSnapshot = useSyncExternalStore(
    subscribeToRecentSearches,
    getRecentSearchesSnapshot,
    getServerRecentSearchesSnapshot,
  );
  const { searches: recentSearches, error: recentSearchLoadError } =
    parseRecentSearches(recentSearchSnapshot);
  const [storageError, setStorageError] = useState("");
  const [multiCitySegments, setMultiCitySegments] = useState<MultiCitySegment[]>(() => {
    if (initialSearch?.multiCity) {
      try {
        const stored = JSON.parse(initialSearch.multiCity) as Array<{
          from: string;
          to: string;
          date: string;
        }>;
        const segments = stored
          .map((segment) => ({
            from: AIRPORTS.find((item) => item.code === segment.from),
            to: AIRPORTS.find((item) => item.code === segment.to),
            date: segment.date,
          }))
          .filter(
            (
              segment,
            ): segment is { from: Airport; to: Airport; date: string } =>
              Boolean(segment.from && segment.to && segment.date),
          );
        if (segments.length >= 2) return segments;
      } catch {
        // Ignore malformed URL state and use the default segments.
      }
    }

    const secondFrom = to;
    const secondTo =
      AIRPORTS.find((item) => item.code === "BOM")?.code === secondFrom.code
        ? AIRPORTS.find((item) => item.code === "DEL")!
        : AIRPORTS.find((item) => item.code === "BOM")!;

    return [
      { from, to, date: departure },
      { from: secondFrom, to: secondTo, date: getDateOffset(departure, 1) },
    ];
  });
  const [error, setError] = useState("");
  const passengerTotal = passengers + children + infants;
  const passengerSummary = `${passengerTotal} ${
    passengerTotal === 1 ? "Passenger" : "Passengers"
  }`;

  useEffect(() => {
    if (!passengerMenuOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !passengerPickerRef.current?.contains(event.target)
      ) {
        setPassengerMenuOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPassengerMenuOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [passengerMenuOpen]);

  const swapCities = () => {
    setFrom(to);
    setTo(from);
    setError("");
  };

  const updatePassengerCount = (
    type: "adults" | "children" | "infants",
    change: -1 | 1,
  ) => {
    if (change > 0 && passengerTotal >= MAX_PASSENGERS) return;
    if (type === "adults") {
      if (passengers + change < Math.max(1, infants)) return;
      setPassengers((count) => count + change);
    } else if (type === "children") {
      if (children + change < 0) return;
      setChildren((count) => count + change);
    } else {
      if (infants + change < 0 || infants + change > passengers) return;
      setInfants((count) => count + change);
    }
    setError("");
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const today = getToday();

    if (tripType === "Multi City") {
      for (let index = 0; index < multiCitySegments.length; index += 1) {
        const segment = multiCitySegments[index];
        if (segment.from.code === segment.to.code) {
          setError(`Departure and destination must be different for flight ${index + 1}.`);
          return;
        }
        if (segment.date < today) {
          setError(`Please select a valid date for flight ${index + 1}.`);
          return;
        }
        if (index > 0 && segment.date < multiCitySegments[index - 1].date) {
          setError("Each flight date must be on or after the previous flight.");
          return;
        }
      }
    } else {
      if (from.code === to.code) {
        setError("Departure and destination must be different.");
        return;
      }
      if (departure < today) {
        setError("Please select a valid departure date.");
        return;
      }
      if (tripType === "Round Trip" && returnDate < departure) {
        setError("Return date cannot be before departure.");
        return;
      }
    }

    const searchFrom =
      tripType === "Multi City" ? multiCitySegments[0].from.code : from.code;
    const searchTo =
      tripType === "Multi City"
        ? multiCitySegments[multiCitySegments.length - 1].to.code
        : to.code;
    const searchDeparture =
      tripType === "Multi City" ? multiCitySegments[0].date : departure;

    const params = new URLSearchParams({
      from: searchFrom,
      to: searchTo,
      departure: searchDeparture,
      tripType,
      passengers: String(passengers),
      children: String(children),
      infants: String(infants),
      travelClass,
      fareType,
    });
    if (tripType === "Round Trip") params.set("returnDate", returnDate);
    if (tripType === "Multi City") {
      params.set(
        "multiCity",
        JSON.stringify(
          multiCitySegments.map((segment) => ({
            from: segment.from.code,
            to: segment.to.code,
            date: segment.date,
          })),
        ),
      );
    }

    setError("");
    const query = params.toString();
    const recentSearch = { query, label: getRecentSearchLabel(params) };
    const updatedSearches = [
      recentSearch,
      ...recentSearches.filter((search) => search.query !== query),
    ].slice(0, MAX_RECENT_SEARCHES);
    try {
      window.localStorage.setItem(
        RECENT_SEARCHES_STORAGE_KEY,
        JSON.stringify(updatedSearches),
      );
      window.dispatchEvent(new Event(RECENT_SEARCHES_STORAGE_KEY));
      setStorageError("");
    } catch {
      setStorageError("This search could not be saved to recent searches.");
    }
    onSearch?.(query);
    router.push(`/flights/search?${query}`);
  };

  return (
    <form onSubmit={handleSearch} className="w-full">
      <div className="my-4 flex w-full flex-wrap items-center gap-2 sm:gap-3">
        <FilterSelect
          label="Trip type"
          value={tripType}
          options={["One Way", "Round Trip" , "Multi City"]}
          onChange={setTripType}
        />
        <div ref={passengerPickerRef} className="relative ">
          <button
            type="button"
            aria-label={`Passengers: ${passengerSummary}`}
            aria-expanded={passengerMenuOpen}
            aria-controls="flight-passenger-picker"
            onClick={() => setPassengerMenuOpen((open) => !open)}
            className="inline-flex h-10 w-[140px] cursor-pointer items-center justify-between gap-2 rounded-full border border-[#E5E1EB] bg-[#F7F5FA] px-3 py-0 text-xs font-semibold text-[#191526] outline-none transition-colors hover:border-brand/40 focus:border-brand"
          >
            {passengerSummary}
            <ChevronDown
              size={13}
              className={`transition-transform ${passengerMenuOpen ? "rotate-180" : ""}`}
            />
          </button>

          {passengerMenuOpen && (
            <div
              id="flight-passenger-picker"
              role="group"
              aria-label="Choose passengers"
              className="absolute left-0 top-full z-50 mt-2 w-[min(280px,calc(100vw-2rem))] rounded-2xl border border-[#EEE8F6] bg-white p-4 shadow-[0_12px_36px_rgba(54,24,105,0.16)]"
            >
              {(
                [
                  {
                    type: "adults",
                    title: "Adults",
                    age: "12+ yrs",
                    value: passengers,
                    canDecrease: passengers > Math.max(1, infants),
                    canIncrease: passengerTotal < MAX_PASSENGERS,
                  },
                  {
                    type: "children",
                    title: "Children",
                    age: "2–12 yrs",
                    value: children,
                    canDecrease: children > 0,
                    canIncrease: passengerTotal < MAX_PASSENGERS,
                  },
                  {
                    type: "infants",
                    title: "Infants",
                    age: "0–2 yrs",
                    value: infants,
                    canDecrease: infants > 0,
                    canIncrease:
                      passengerTotal < MAX_PASSENGERS && infants < passengers,
                  },
                ] as const
              ).map((passenger) => (
                <div
                  key={passenger.type}
                  className="flex items-center justify-between gap-3 py-2"
                >
                  <div>
                    <p className="text-sm font-bold text-[#191526]">
                      {passenger.title}
                    </p>
                    <p className="text-xs text-[#696573]">{passenger.age}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label={`Remove one ${passenger.title.toLowerCase()}`}
                      disabled={!passenger.canDecrease}
                      onClick={() => updatePassengerCount(passenger.type, -1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1E9FB] text-base font-semibold text-brand transition-colors hover:bg-[#E9DDF8] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>
                    <span
                      aria-live="polite"
                      className="w-3 text-center text-sm font-semibold text-[#514B60]"
                    >
                      {passenger.value}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add one ${passenger.title.toLowerCase()}`}
                      disabled={!passenger.canIncrease}
                      onClick={() => updatePassengerCount(passenger.type, 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1E9FB] text-base font-semibold text-brand transition-colors hover:bg-[#E9DDF8] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
              <p className="mt-2 border-t border-[#F0ECF5] pt-3 text-[11px] text-[#696573]">
                Up to {MAX_PASSENGERS} passengers. Infants must travel with an adult.
              </p>
              <button
                type="button"
                onClick={() => setPassengerMenuOpen(false)}
                className="mt-3 w-full rounded-lg bg-brand py-2 text-sm font-semibold text-white hover:bg-brand/90"
              >
                Done
              </button>
            </div>
          )}
        </div>
        <FilterSelect
          label="Travel class"
          value={travelClass}
          options={["Economy", "Premium Economy", "Business", "First Class"]}
          onChange={setTravelClass}
        />
      </div>

      {tripType === "Multi City" ? (
        <div className="mt-6 space-y-3">
          {multiCitySegments.map((segment, index) => (
            <div
              key={index}
              className="grid grid-cols-1 items-center gap-2 md:grid-cols-[1fr_1fr_0.75fr_auto]"
            >
              <CityField
                label={`From ${index + 1}`}
                airport={segment.from}
                onChange={(airport) =>
                  setMultiCitySegments((segments) =>
                    segments.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, from: airport } : item,
                    ),
                  )
                }
              />
              <CityField
                label={`To ${index + 1}`}
                airport={segment.to}
                onChange={(airport) =>
                  setMultiCitySegments((segments) =>
                    segments.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, to: airport } : item,
                    ),
                  )
                }
              />
              <DateField
                label={`Date ${index + 1}`}
                value={segment.date}
                min={index === 0 ? getToday() : multiCitySegments[index - 1].date}
                onChange={(value) =>
                  setMultiCitySegments((segments) =>
                    segments.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, date: value } : item,
                    ),
                  )
                }
              />
              {multiCitySegments.length > 2 ? (
                <button
                  type="button"
                  aria-label={`Remove flight ${index + 1}`}
                  onClick={() =>
                    setMultiCitySegments((segments) =>
                      segments.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                  className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-red-200 text-lg font-bold text-red-600 hover:bg-red-50"
                >
                  ×
                </button>
              ) : (
                <span className="hidden w-9 md:block" />
              )}
            </div>
          ))}
          {multiCitySegments.length < 6 && (
            <button
              type="button"
              onClick={() =>
                setMultiCitySegments((segments) => {
                  const last = segments[segments.length - 1];
                  return [
                    ...segments,
                    {
                      from: last.to,
                      to: AIRPORTS.find((item) => item.code === "DEL")!,
                      date: getDateOffset(last.date, 1),
                    },
                  ];
                })
              }
              className="rounded-full border border-brand/30 px-4 py-2 text-xs font-bold text-brand hover:bg-[#F7F5FA]"
            >
              + Add another flight
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 items-center gap-3 lg:grid-cols-[1.4fr_1fr]">
          <div className="relative grid grid-cols-2 gap-2">
            <CityField label="From" airport={from} onChange={setFrom} />
            <button
              type="button"
              onClick={swapCities}
              aria-label="Swap departure and destination"
              className="absolute left-1/2 top-1/2 z-10 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white shadow-sm transition-transform hover:scale-110"
            >
              <ArrowLeftRight size={15} />
            </button>
            <CityField label="To" airport={to} onChange={setTo} />
          </div>

          <div className={`grid gap-2 ${tripType === "Round Trip" ? "grid-cols-2" : "grid-cols-1"}`}>
            <DateField
              label="Departure"
              value={departure}
              min={getToday()}
              onChange={(value) => {
                setDeparture(value);
                setError("");
                if (returnDate < value) setReturnDate(value);
              }}
            />
            {tripType === "Round Trip" && (
              <DateField
                label="Return"
                value={returnDate}
                min={departure}
                onChange={(value) => {
                  setReturnDate(value);
                  setError("");
                }}
              />
            )}
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-[#696573]">Fare type:</span>
        {FARE_TYPES.map((fare) => (
          <button
            key={fare}
            type="button"
            aria-pressed={fareType === fare}
            onClick={() => setFareType(fare)}
            className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
              fareType === fare
                ? "border-brand bg-brand font-semibold text-white"
                : "border-[#EAE7EF] bg-white text-[#514B60] hover:border-brand/40"
            }`}
          >
            {fare}
          </button>
        ))}
      </div>

     
      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          className="flex h-[52px] w-full items-center justify-center gap-3 rounded-full bg-brand px-8 text-sm font-bold text-white transition-all hover:bg-brand/90 active:scale-[0.98] sm:w-auto"
        >
          Search Flights
          <ArrowRight size={18} />
        </button>
      </div>
      {recentSearches.length > 0 && (
        <section
          aria-label="Recent flight searches"
          className="mt-4 border-t border-[#EAE7EF] pt-3 font-bold  flex  items-center gap-2 overflow-x-auto sm:gap-3"
        >
          <h2 className="shrink-0 text-[11px] uppercase tracking-wide text-[#92909F]">
            Recent
          </h2>
          <div className="flex flex-nowrap gap-2">
            {recentSearches.map((search) => (
              <button
                key={search.query}
                type="button"
                onClick={() => router.push(`/flights/search?${search.query}`)}
                title={search.label}
                className="h-9 w-40 shrink-0 truncate rounded-full border border-[#E5E1EB] bg-[#F7F5FA] px-3 text-center text-xs font-medium text-[#191526] transition-colors hover:border-brand/40"
              >
                {search.label}
              </button>
            ))}
          </div>
        </section>
      )}
      
    </form>
  );
}


"use client";

import {
  type FormEvent,
  useState,
  useSyncExternalStore,
} from "react";

import { useRouter } from "next/navigation";

import {
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  MapPin,
} from "lucide-react";

import DropdownSelect from "../DropdownSelect";
import DatePickerModal from "../DatePickerModal";
import { BUS_CITIES } from "@/app/data/bus/busRoots";

const BUS_CITY_OPTIONS = Object.entries(BUS_CITIES).map(
  ([value, city]) => ({
    value,
    label: city.name,
    description: city.state,
  }),
);

const RECENT_SEARCHES_STORAGE_KEY =
  "paymm:recent-bus-searches";

const MAX_RECENT_SEARCHES = 5;

const STORAGE_READ_ERROR =
  "__paymm_recent_search_storage_error__";

type RecentSearch = {
  label: string;
  query: string;
};

interface BusCardProps {
  initialSearch?: {
    from?: string;
    to?: string;
    departure?: string;
  };
}

// Get today's date
function getToday() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

// Validate recent search data
function isRecentSearch(
  value: unknown,
): value is RecentSearch {
  if (!value || typeof value !== "object") {
    return false;
  }

  const search = value as Record<string, unknown>;

  return (
    typeof search.label === "string" &&
    typeof search.query === "string"
  );
}

// Subscribe to local storage changes
function subscribeToRecentSearches(
  onChange: () => void,
) {
  window.addEventListener("storage", onChange);

  window.addEventListener(
    RECENT_SEARCHES_STORAGE_KEY,
    onChange,
  );

  return () => {
    window.removeEventListener("storage", onChange);

    window.removeEventListener(
      RECENT_SEARCHES_STORAGE_KEY,
      onChange,
    );
  };
}

// Read recent searches
function getRecentSearchesSnapshot() {
  try {
    return (
      window.localStorage.getItem(
        RECENT_SEARCHES_STORAGE_KEY,
      ) ?? "[]"
    );
  } catch {
    return STORAGE_READ_ERROR;
  }
}

function getServerRecentSearchesSnapshot() {
  return "[]";
}

// Parse recent searches
function parseRecentSearches(snapshot: string) {
  if (snapshot === STORAGE_READ_ERROR) {
    return {
      searches: [] as RecentSearch[],
      error:
        "Recent searches could not be loaded from this device.",
    };
  }

  try {
    const parsed: unknown = JSON.parse(snapshot);

    if (!Array.isArray(parsed)) {
      throw new Error(
        "Stored recent searches are not a list.",
      );
    }

    return {
      searches: parsed
        .filter(isRecentSearch)
        .slice(0, MAX_RECENT_SEARCHES),
      error: "",
    };
  } catch {
    return {
      searches: [] as RecentSearch[],
      error:
        "Recent searches could not be loaded from this device.",
    };
  }
}

// Reusable city field
function CityField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative flex min-h-[92px] min-w-0 cursor-pointer flex-col justify-center rounded-2xl border border-[#E5E1EB] bg-[#F7F5FA] px-4 py-3 transition-colors hover:border-brand/40 focus-within:border-brand">
      
      {/* Field label */}
      <span className="flex items-center gap-1 text-xs font-semibold uppercase text-[#92909F]">
        <MapPin size={13} />
        {label}
      </span>

      {/* City selector */}
      <DropdownSelect
        label={label}
        value={value}
        options={BUS_CITY_OPTIONS}
        searchable
        modal
        modalTitle={`Select ${label.toLowerCase()} city`}
        optionIcon="bus"
        searchPlaceholder="Search city"
        onChange={onChange}
        containerClassName="w-full"
        className="!h-auto !min-h-0 !justify-start !gap-1 !rounded-none !border-0 !bg-transparent !px-0 !py-0 !text-xl !font-extrabold !leading-tight !tracking-tight !text-[#191526] !shadow-none !ring-0 sm:!text-2xl"
      />

      {/* State name */}
      <span className="truncate text-xs text-[#696573]">
        {BUS_CITIES[value]?.state}
      </span>
    </div>
  );
}

// Reusable date field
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
    <div className="flex min-h-[92px] min-w-0 flex-col justify-center rounded-2xl border border-[#E5E1EB] bg-[#F7F5FA] px-4 py-3 transition-colors hover:border-brand/40 focus-within:border-brand">
      
      {/* Date label */}
      <span className="flex items-center gap-1 text-xs font-semibold uppercase text-[#92909F]">
        <CalendarDays size={13} />
        {label}
      </span>

      {/* Date picker */}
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

// Main BusCard component
export default function BusCard({
  initialSearch,
}: BusCardProps) {
  const router = useRouter();

  const [from, setFrom] = useState(() =>
    initialSearch?.from &&
    BUS_CITIES[initialSearch.from]
      ? initialSearch.from
      : "delhi",
  );

  const [to, setTo] = useState(() =>
    initialSearch?.to &&
    BUS_CITIES[initialSearch.to]
      ? initialSearch.to
      : "mumbai",
  );

  const [departure, setDeparture] = useState(
    () => initialSearch?.departure || getToday(),
  );

  const [error, setError] = useState("");

  const [storageError, setStorageError] =
    useState("");

  const recentSearchSnapshot = useSyncExternalStore(
    subscribeToRecentSearches,
    getRecentSearchesSnapshot,
    getServerRecentSearchesSnapshot,
  );

  const {
    searches: recentSearches,
    error: recentSearchLoadError,
  } = parseRecentSearches(recentSearchSnapshot);

  // Swap departure and destination
  const handleSwap = () => {
    setFrom(to);
    setTo(from);
    setError("");
  };

  // Handle bus search
  const handleSearch = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    // Validate cities
    if (from === to) {
      setError(
        "Choose different departure and destination cities.",
      );
      return;
    }

    // Validate departure date
    const departureDate = new Date(
      `${departure}T00:00:00`,
    );

    if (
      !departure ||
      Number.isNaN(departureDate.getTime()) ||
      departure < getToday()
    ) {
      setError(
        "Please select a valid departure date.",
      );
      return;
    }

    setError("");

    const params = new URLSearchParams({
      from,
      to,
      departure,
    });

    const query = params.toString();

    const fromCity =
      BUS_CITIES[from]?.name ?? from;

    const toCity =
      BUS_CITIES[to]?.name ?? to;

    const dateLabel =
      departureDate.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      });

    const recentSearch: RecentSearch = {
      query,
      label: `${fromCity} → ${toCity} · ${dateLabel}`,
    };

    const updatedSearches = [
      recentSearch,
      ...recentSearches.filter(
        (search) => search.query !== query,
      ),
    ].slice(0, MAX_RECENT_SEARCHES);

    try {
      window.localStorage.setItem(
        RECENT_SEARCHES_STORAGE_KEY,
        JSON.stringify(updatedSearches),
      );

      window.dispatchEvent(
        new Event(RECENT_SEARCHES_STORAGE_KEY),
      );

      setStorageError("");
    } catch {
      setStorageError(
        "This search could not be saved to recent searches.",
      );
    }

    router.push(`/bus/search?${query}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="w-full"
    >
      {/* Main search fields */}
      <div className="mt-6 grid grid-cols-1 items-center gap-3 lg:grid-cols-[1.4fr_1fr]">
        
        {/* From and To fields */}
        <div className="relative grid grid-cols-2 gap-2">
          
          <CityField
            label="From"
            value={from}
            onChange={(value) => {
              setFrom(value);
              setError("");
            }}
          />

          {/* Swap button */}
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap departure and destination"
            className="absolute left-1/2 top-1/2 z-10 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white shadow-sm transition-transform hover:scale-110"
          >
            <ArrowLeftRight size={15} />
          </button>

          <CityField
            label="To"
            value={to}
            onChange={(value) => {
              setTo(value);
              setError("");
            }}
          />
        </div>

        {/* Departure date */}
        <DateField
          label="Departure"
          value={departure}
          min={getToday()}
          onChange={(value) => {
            setDeparture(value);
            setError("");
          }}
        />
      </div>

      {/* Validation error */}
      {error && (
        <p
          role="alert"
          className="mt-3 text-sm font-medium text-red-600"
        >
          {error}
        </p>
      )}

      {/* Search buses CTA */}
      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          className="flex h-[52px] w-full items-center justify-center gap-3 rounded-full bg-brand px-8 text-sm font-bold text-white transition-all hover:bg-brand/90 active:scale-[0.98] sm:w-auto"
        >
          Search Buses
          <ArrowRight size={18} />
        </button>
      </div>

      {/* Recent searches */}
      {recentSearches.length > 0 && (
        <section
          aria-label="Recent bus searches"
          className="mt-4 flex items-center gap-2 overflow-x-auto border-t border-[#EAE7EF] pt-3 sm:gap-3"
        >
          <h2 className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-[#92909F]">
            Recent
          </h2>

          <div className="flex flex-nowrap gap-2">
            {recentSearches.map((search) => (
              <button
                key={search.query}
                type="button"
                onClick={() =>
                  router.push(
                    `/bus/search?${search.query}`,
                  )
                }
                title={search.label}
                className="h-9 w-40 shrink-0 truncate rounded-full border border-[#E5E1EB] bg-[#F7F5FA] px-3 text-center text-xs font-medium text-[#191526] transition-colors hover:border-brand/40"
              >
                {search.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Storage errors */}
      {(storageError || recentSearchLoadError) && (
        <p
          role="status"
          className="mt-2 text-xs text-[#696573]"
        >
          {storageError || recentSearchLoadError}
        </p>
      )}
    </form>
  );
}

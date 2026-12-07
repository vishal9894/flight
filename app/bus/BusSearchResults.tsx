"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bus,
  Check,
  SlidersHorizontal,
  Ticket,
} from "lucide-react";
import { searchBus } from "../services/bus.service";
import Skeleton from "../components/Skeleton";
import type {
  BusSearchRequest,
  BusSearchResult,
} from "../types/bus";

interface BusSearchResultsProps {
  request: BusSearchRequest;
  from: string;
  to: string;
  fromName: string;
  toName: string;
}

type SearchState =
  | { status: "loading" }
  | { status: "success"; buses: BusSearchResult[]; resultCount: number }
  | { status: "error"; message: string };

type SortOption = "Departure" | "Price" | "Duration" | "Seats left";

const DEPARTURE_FILTERS = [
  { value: "before6", label: "Before 6 am" },
  { value: "6to12", label: "6 am – 12 pm" },
  { value: "12to18", label: "12 pm – 6 pm" },
  { value: "after18", label: "After 6 pm" },
];
const EMPTY_BUSES: BusSearchResult[] = [];

function formatTime(value: string) {
  const match = value.match(/T(\d{2}):(\d{2})/);
  if (!match) return "--:--";

  const hour = Number(match[1]);
  const minute = match[2];
  if (hour < 0 || hour > 23) return "--:--";

  return `${hour % 12 || 12}:${minute} ${hour < 12 ? "AM" : "PM"}`;
}

function getHour(value: string) {
  const match = value.match(/T(\d{2}):/);
  return match ? Number(match[1]) : -1;
}

function formatDuration(minutes: number) {
  if (!Number.isFinite(minutes) || minutes < 0) return "Duration unavailable";
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

function formatFare(value: number | string) {
  const fare = Number(value);
  return Number.isFinite(fare)
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(fare)
    : "Fare unavailable";
}

function getFare(value: number | string) {
  const fare = Number(value);
  return Number.isFinite(fare) ? fare : Number.POSITIVE_INFINITY;
}

function toggleValue(
  value: string,
  selected: string[],
  setSelected: (values: string[]) => void,
) {
  setSelected(
    selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value],
  );
}

function matchesDepartureFilter(bus: BusSearchResult, filter: string) {
  const hour = getHour(bus.DepartureTime);
  if (hour < 0) return false;
  if (filter === "before6") return hour < 6;
  if (filter === "6to12") return hour >= 6 && hour < 12;
  if (filter === "12to18") return hour >= 12 && hour < 18;
  return hour >= 18;
}

function busTypes(bus: BusSearchResult) {
  return [
    ...(bus.IsAC ? ["AC"] : ["Non-AC"]),
    ...(bus.Sleeper ? ["Sleeper"] : []),
    ...(bus.Seater ? ["Seater"] : []),
  ];
}

export default function BusSearchResults({
  request,
  from,
  to,
  fromName,
  toName,
}: BusSearchResultsProps) {
  const [state, setState] = useState<SearchState>({ status: "loading" });
  const [sortBy, setSortBy] = useState<SortOption>("Departure");
  const [departureFilters, setDepartureFilters] = useState<string[]>([]);
  const [typeFilters, setTypeFilters] = useState<string[]>([]);
  const [operatorFilters, setOperatorFilters] = useState<string[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    void searchBus(request, controller.signal)
      .then((response) => {
        setState({
          status: "success",
          buses: response.data.Result ?? [],
          resultCount: response.resultCount,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Unable to search buses. Please try again.",
        });
      });

    return () => controller.abort();
  }, [request]);

  const buses = state.status === "success" ? state.buses : EMPTY_BUSES;
  const operators = useMemo(
    () =>
      Array.from(
        new Set(buses.map((bus) => bus.TravelsName).filter(Boolean)),
      ).sort((first, second) => first.localeCompare(second)),
    [buses],
  );

  const visibleBuses = useMemo(() => {
    const filtered = buses.filter((bus) => {
      const matchesTime =
        departureFilters.length === 0 ||
        departureFilters.some((filter) => matchesDepartureFilter(bus, filter));
      const matchesType =
        typeFilters.length === 0 ||
        typeFilters.some((type) => busTypes(bus).includes(type));
      const matchesOperator =
        operatorFilters.length === 0 ||
        operatorFilters.includes(bus.TravelsName);
      return matchesTime && matchesType && matchesOperator;
    });

    return filtered.sort((first, second) => {
      if (sortBy === "Price") {
        return getFare(first.DisplayFare) - getFare(second.DisplayFare);
      }
      if (sortBy === "Duration") return first.Duration - second.Duration;
      if (sortBy === "Seats left") {
        return second.AvailableSeats - first.AvailableSeats;
      }
      return first.DepartureTime.localeCompare(second.DepartureTime);
    });
  }, [buses, departureFilters, operatorFilters, sortBy, typeFilters]);

  const clearFilters = () => {
    setDepartureFilters([]);
    setTypeFilters([]);
    setOperatorFilters([]);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[244px_minmax(0,1fr)]">
      {state.status === "success" && (
        <aside className="self-start rounded-2xl border border-[#EEE8F6] bg-white p-4 shadow-sm lg:sticky lg:top-24">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-[#29243A]">
              <SlidersHorizontal size={16} />
              Filters
            </h2>
            <button
              type="button"
              onClick={clearFilters}
              disabled={
                departureFilters.length === 0 &&
                typeFilters.length === 0 &&
                operatorFilters.length === 0
              }
              className="text-xs font-semibold text-brand hover:underline disabled:cursor-default disabled:text-[#AAA4B6] disabled:no-underline"
            >
              Clear
            </button>
          </div>

          <fieldset>
            <legend className="mb-2 text-[10px] font-bold uppercase tracking-wide text-[#9690A2]">
              Departure time
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {DEPARTURE_FILTERS.map((filter) => {
                const checked = departureFilters.includes(filter.value);
                return (
                  <label
                    key={filter.value}
                    className={`cursor-pointer rounded-lg border px-2 py-2 text-center text-[11px] font-semibold transition-colors ${
                      checked
                        ? "border-brand bg-[#F1E9FB] text-brand"
                        : "border-[#EEE8F6] text-[#615B6E] hover:border-brand/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        toggleValue(
                          filter.value,
                          departureFilters,
                          setDepartureFilters,
                        )
                      }
                      className="sr-only"
                    />
                    {filter.label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="mb-2 text-[10px] font-bold uppercase tracking-wide text-[#9690A2]">
              Bus type
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {["AC", "Non-AC", "Sleeper", "Seater"].map((type) => {
                const checked = typeFilters.includes(type);
                return (
                  <label
                    key={type}
                    className={`cursor-pointer rounded-lg border px-2 py-2 text-center text-[11px] font-semibold transition-colors ${
                      checked
                        ? "border-brand bg-[#F1E9FB] text-brand"
                        : "border-[#EEE8F6] text-[#615B6E] hover:border-brand/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        toggleValue(type, typeFilters, setTypeFilters)
                      }
                      className="sr-only"
                    />
                    {type}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="mb-2 text-[10px] font-bold uppercase tracking-wide text-[#9690A2]">
              Operators
            </legend>
            <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {operators.map((operator) => (
                <label
                  key={operator}
                  className="flex cursor-pointer items-center gap-2 text-xs text-[#514B60]"
                >
                  <input
                    type="checkbox"
                    checked={operatorFilters.includes(operator)}
                    onChange={() =>
                      toggleValue(
                        operator,
                        operatorFilters,
                        setOperatorFilters,
                      )
                    }
                    className="h-3.5 w-3.5 accent-[#6024D7]"
                  />
                  <span className="truncate">{operator}</span>
                </label>
              ))}
              {operators.length === 0 && (
                <p className="text-xs text-[#9690A2]">No operators found</p>
              )}
            </div>
          </fieldset>
        </aside>
      )}

      <div className="min-w-0">
        {state.status === "loading" && (
          <div
            role="status"
            aria-label="Loading bus results"
            className="space-y-3"
          >
            {Array.from({ length: 4 }).map((_, index) => (
              <article
                key={index}
                className="overflow-hidden rounded-2xl border border-[#EEE8F6] bg-white shadow-sm"
              >
                <div className="grid gap-5 p-4 sm:p-5 xl:grid-cols-[minmax(160px,1.15fr)_minmax(250px,1.6fr)_minmax(128px,0.7fr)] xl:items-center">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-36 rounded" />
                    <Skeleton className="h-3 w-48 max-w-full rounded" />
                    <div className="flex gap-2 pt-1">
                      <Skeleton className="h-5 w-12 rounded-full" />
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </div>
                  </div>
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <div className="space-y-2">
                      <Skeleton className="h-6 w-16 rounded" />
                      <Skeleton className="h-3 w-20 max-w-full rounded" />
                    </div>
                    <Skeleton className="h-1 w-16 rounded-full" />
                    <div className="space-y-2 justify-self-end">
                      <Skeleton className="h-6 w-16 rounded" />
                      <Skeleton className="h-3 w-20 max-w-full rounded" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-[#F0ECF5] pt-3 xl:flex-col xl:items-end xl:border-0 xl:pt-0">
                    <div className="space-y-2 xl:text-right">
                      <Skeleton className="h-3 w-14 rounded xl:ml-auto" />
                      <Skeleton className="h-6 w-20 rounded xl:ml-auto" />
                      <Skeleton className="h-3 w-24 rounded xl:ml-auto" />
                    </div>
                    <Skeleton className="h-9 w-28 rounded-full" />
                  </div>
                </div>
                <div className="flex gap-3 border-t border-[#F0ECF5] px-4 py-3 sm:px-5">
                  <Skeleton className="h-3 w-16 rounded" />
                  <Skeleton className="h-3 w-20 rounded" />
                  <Skeleton className="h-3 w-14 rounded" />
                </div>
              </article>
            ))}
          </div>
        )}

        {state.status === "error" && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{state.message}</p>
          </div>
        )}

        {state.status === "success" && (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold text-[#817A91]">
                  Sort:
                </span>
                {(
                  ["Departure", "Price", "Duration", "Seats left"] as const
                ).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={sortBy === option}
                    onClick={() => setSortBy(option)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      sortBy === option
                        ? "border-brand bg-brand text-white"
                        : "border-[#E8E1F1] bg-white text-[#514B60] hover:border-brand/40"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[#817A91]">
                {visibleBuses.length} of {state.resultCount} buses
              </span>
            </div>

            {visibleBuses.length === 0 ? (
              <div className="rounded-2xl border border-[#EEE8F6] bg-white p-8 text-center">
                <Bus size={24} className="mx-auto mb-2 text-[#9690A2]" />
                <p className="font-bold text-[#29243A]">No buses match these filters</p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-2 text-sm font-semibold text-brand hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleBuses.map((bus, index) => {
                  const amenities = bus.Amenities?.map(({ Name }: { Name: string }) => Name).filter(Boolean) ?? [];
                  const policies = bus.CancellationPolicies?.map(
                    ({ PolicyString }: { PolicyString: string }) => PolicyString,
                  ).filter(Boolean) ?? [];
                  const typeLabels = busTypes(bus);
                  const busKey = `${bus.SrdvIndex ?? "bus"}-${bus.ResultIndex}-${index}`;
                  const canSelectSeats =
                    bus.Bookable &&
                    bus.SrdvIndex !== undefined &&
                    bus.ResultIndex !== undefined;
                  const seatSearchParams = new URLSearchParams({
                    from,
                    to,
                    departure: request.DepartDate,
                    resultIndex: String(bus.ResultIndex),
                    srdvIndex: String(bus.SrdvIndex),
                  });

                  return (
                    <article
                      key={busKey}
                      className="overflow-hidden rounded-2xl border border-[#EEE8F6] bg-white shadow-sm"
                    >
                      <div className="grid gap-5 p-4 sm:p-5 xl:grid-cols-[minmax(160px,1.15fr)_minmax(250px,1.6fr)_minmax(128px,0.7fr)] xl:items-center">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-extrabold text-[#191526]">
                            {bus.TravelsName || "Bus operator"}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-xs text-[#696573]">
                            {bus.BusType || "Bus"}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {typeLabels.map((type) => (
                              <span
                                key={type}
                                className="rounded-full bg-[#F1E9FB] px-2 py-1 text-[10px] font-bold text-brand"
                              >
                                {type}
                              </span>
                            ))}
                            {bus.MTicketEnabled && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F3F8] px-2 py-1 text-[10px] font-semibold text-[#696573]">
                                <Ticket size={10} />
                                m-Ticket
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                          <div>
                            <p className="text-lg font-extrabold text-[#191526] sm:text-xl">
                              {formatTime(bus.DepartureTime)}
                            </p>
                            <p className="mt-0.5 truncate text-[10px] text-[#817A91]">
                              {fromName}
                            </p>
                          </div>
                          <div className="flex min-w-[72px] flex-col items-center text-[10px] text-[#817A91]">
                            <span>{formatDuration(bus.Duration)}</span>
                            <span className="relative my-2 h-px w-full bg-[#DED6EB]">
                              <span className="absolute -left-0.5 -top-1 h-2 w-2 rounded-full bg-brand" />
                              <span className="absolute -right-0.5 -top-1 h-2 w-2 rounded-full bg-brand" />
                            </span>
                            <span className="text-[#A34E00]">
                              {bus.IsArrivingNextDay ? "Next day" : "Direct"}
                            </span>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-extrabold text-[#191526] sm:text-xl">
                              {formatTime(bus.ArrivalTime)}
                            </p>
                            <p className="mt-0.5 truncate text-[10px] text-[#817A91]">
                              {toName}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-row items-center justify-between gap-3 border-t border-[#F0ECF5] pt-3 xl:flex-col xl:items-end xl:border-0 xl:pt-0">
                          <div className="xl:text-right">
                            <p className="text-[10px] text-[#817A91]">
                              Starts from
                            </p>
                            <p className="text-lg font-extrabold leading-tight text-[#191526] sm:text-xl">
                              {formatFare(bus.DisplayFare)}
                            </p>
                            <p className="text-[10px] font-semibold text-[#0F9D6E]">
                              {bus.AvailableSeats} seats left
                            </p>
                          </div>
                          {canSelectSeats ? (
                            <Link
                              href={`/bus/search/seats?${seatSearchParams.toString()}`}
                              className="shrink-0 rounded-full bg-brand px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-brand-hover"
                            >
                              Select seats
                            </Link>
                          ) : (
                            <button
                              type="button"
                              disabled
                              title="This bus is currently not bookable."
                              className="shrink-0 rounded-full bg-brand px-4 py-2 text-xs font-bold text-white opacity-50"
                            >
                              Select seats
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0ECF5] px-4 py-2.5 text-[10px] text-[#696573] sm:px-5">
                        <div className="flex flex-wrap gap-x-3 gap-y-1">
                          {amenities.length > 0 ? (
                            amenities.map((amenity: string) => (
                              <span key={amenity} className="inline-flex items-center gap-1">
                                <Check size={11} className="text-[#0F9D6E]" />
                                {amenity}
                              </span>
                            ))
                          ) : (
                            <span>No amenities listed</span>
                          )}
                        </div>
                        {policies.length > 0 && (
                          <details className="group">
                            <summary className="cursor-pointer list-none font-semibold text-brand hover:underline">
                              Cancellation policy
                              <span className="ml-1 inline-block transition-transform group-open:rotate-180">
                                ↓
                              </span>
                            </summary>
                            <ul className="mt-2 space-y-1 text-right text-[#696573]">
                              {policies.map((policy: string, policyIndex: number) => (
                                <li key={`${busKey}-policy-${policyIndex}`}>
                                  {policy}
                                </li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

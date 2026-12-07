"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Armchair,
  ArrowLeft,
  ArrowRight,
  Bus,
  Clock3,
  MapPin,
} from "lucide-react";
import Skeleton from "../components/Skeleton";
import {
  getBusSeatLayout,
  searchBus,
} from "../services/bus.service";
import type {
  BusPoint,
  BusSearchRequest,
  BusSearchResult,
  BusSeat,
  BusSeatLayoutResponse,
  BusSeatRow,
} from "../types/bus";

interface BusSeatSelectionProps {
  request: BusSearchRequest;
  from: string;
  to: string;
  fromName: string;
  toName: string;
  resultIndex: string;
  srdvIndex: string;
  initialSelectedSeatKeys?: string[];
  initialBoardingId?: string;
  initialDroppingId?: string;
}

interface LoadedBus {
  bus: BusSearchResult;
  layout: BusSeatLayoutResponse["data"];
}

type PointTab = "boarding" | "dropping";

function isTrue(value: boolean | string | undefined) {
  return value === true || String(value).toLowerCase() === "true";
}

function formatTime(value?: string) {
  if (!value) return "--:--";
  const isoMatch = value.match(/T(\d{2}):(\d{2})/);
  const timeMatch = value.match(/^(\d{1,2}):(\d{2})/);
  const match = isoMatch ?? timeMatch;
  if (!match) return value;
  const hour = Number(match[1]);
  if (hour < 0 || hour > 23) return value;
  return `${hour % 12 || 12}:${match[2]} ${hour < 12 ? "AM" : "PM"}`;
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

function rowValues(row: BusSeatRow) {
  return Object.values(row)
    .filter((seat): seat is BusSeat => !!seat && typeof seat === "object")
    .sort((first, second) => first.ColumnNo - second.ColumnNo);
}

function getDeckRows(
  rows: BusSeatRow[] | Record<string, BusSeatRow> | false | null | undefined,
) {
  if (!rows) return [];
  const rowMaps = Array.isArray(rows) ? rows : Object.values(rows);
  return rowMaps
    .map(rowValues)
    .filter((row) => row.length > 0)
    .sort((first, second) => first[0].RowNo - second[0].RowNo);
}

function seatKey(seat: BusSeat) {
  return `${isTrue(seat.IsUpper) ? "upper" : "lower"}-${seat.SeatName}`;
}

function pointKey(point: BusPoint) {
  return String(point.Id);
}

function PointOption({
  point,
  selected,
  onSelect,
}: {
  point: BusPoint;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`w-full rounded-xl border p-3 text-left transition-colors ${
        selected
          ? "border-brand bg-[#F7F1FF]"
          : "border-[#EEE8F6] bg-white hover:border-[#CFC2E7]"
      }`}
    >
      <span className="flex items-start gap-2">
        <span
          className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
            selected ? "border-brand" : "border-[#C8C1D2]"
          }`}
        >
          {selected && <span className="h-2 w-2 rounded-full bg-brand" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center justify-between gap-1">
            <span className="text-sm font-bold text-[#211C2C]">
              {point.Name || "Stop"}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
              <Clock3 size={12} />
              {formatTime(point.Time)}
            </span>
          </span>
          {point.Address && (
            <span className="mt-1 block text-xs leading-5 text-[#777181]">
              {point.Address}
            </span>
          )}
          {point.Landmark && (
            <span className="mt-1 block text-[11px] text-[#777181]">
              Near {point.Landmark}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

function SeatMap({
  rows,
  selectedSeats,
  onToggle,
  maxSeats,
}: {
  rows: BusSeat[][];
  selectedSeats: BusSeat[];
  onToggle: (seat: BusSeat) => void;
  maxSeats?: number;
}) {
  const columnCount = Math.max(
    1,
    ...rows.flatMap((row) => row.map((seat) => seat.ColumnNo + 1)),
  );
  const selectedKeys = new Set(selectedSeats.map(seatKey));

  if (!rows.length) {
    return (
      <div className="rounded-xl bg-[#F8F7FC] p-5 text-center text-sm text-[#777181]">
        No seats are listed on this deck.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto pb-2">
      <div className="mx-auto min-w-[420px] max-w-[650px] rounded-[26px] border border-[#E8E2EF] bg-white p-4 sm:p-5">
        <div className="mb-5 flex items-center justify-between border-b border-dashed border-[#E6DFEC] pb-3 text-xs font-semibold text-[#777181]">
          <span>FRONT OF BUS</span>
          <span className="inline-flex items-center gap-1">
            <Bus size={14} />
            Driver
          </span>
        </div>
        <div className="space-y-2.5">
          {rows.map((row, rowIndex) => {
            const seatsByColumn = new Map(
              row.map((seat) => [seat.ColumnNo, seat]),
            );
            return (
              <div
                key={`${row[0].RowNo}-${rowIndex}`}
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: columnCount }, (_, column) => {
                  const seat = seatsByColumn.get(column);
                  if (!seat) return <span key={column} aria-hidden="true" />;

                  const available = isTrue(seat.SeatStatus);
                  const selected = selectedKeys.has(seatKey(seat));
                  const ladiesSeat = isTrue(seat.IsLadiesSeat);
                  const atSeatLimit =
                    !!maxSeats && selectedSeats.length >= maxSeats && !selected;
                  return (
                    <button
                      key={seatKey(seat)}
                      type="button"
                      disabled={!available || atSeatLimit}
                      aria-pressed={selected}
                      aria-label={`${seat.SeatName}, ${available ? "available" : "booked"}, ${formatFare(seat.SeatFare)}`}
                      title={
                        available
                          ? `${seat.SeatName} - ${formatFare(seat.SeatFare)}`
                          : `${seat.SeatName} - Booked`
                      }
                      onClick={() => onToggle(seat)}
                      className={`flex min-h-[60px] min-w-0 flex-col items-center justify-center rounded-lg border px-1 py-1 text-[10px] font-bold transition-colors disabled:cursor-not-allowed ${
                        selected
                          ? "border-brand bg-brand text-white"
                          : !available
                            ? "border-[#D9D5DE] bg-[#E8E6EB] text-[#9994A0]"
                            : ladiesSeat
                              ? "border-[#E79CB7] bg-[#FFF3F7] text-[#A13D65] hover:bg-[#FCE5EE]"
                              : "border-[#B9A8D9] bg-white text-[#4E3A70] hover:bg-[#F2ECFA]"
                      }`}
                    >
                      <Armchair size={16} aria-hidden="true" />
                      <span className="mt-0.5 truncate">{seat.SeatName}</span>
                      {available && (
                        <span className="mt-0.5 whitespace-nowrap text-[8px] leading-none">
                          {formatFare(seat.SeatFare)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
        <p className="mt-4 border-t border-dashed border-[#E6DFEC] pt-3 text-center text-[10px] font-semibold text-[#777181]">
          REAR OF BUS
        </p>
      </div>
    </div>
  );
}

export default function BusSeatSelection({
  request,
  from,
  to,
  fromName,
  toName,
  resultIndex,
  srdvIndex,
  initialSelectedSeatKeys = [],
  initialBoardingId = "",
  initialDroppingId = "",
}: BusSeatSelectionProps) {
  const router = useRouter();
  const [loadedBus, setLoadedBus] = useState<LoadedBus | null>(null);
  const [error, setError] = useState("");
  const [selectedSeats, setSelectedSeats] = useState<BusSeat[]>([]);
  const [deck, setDeck] = useState<"lower" | "upper">("lower");
  const [pointTab, setPointTab] = useState<PointTab>("boarding");
  const [selectedBoardingId, setSelectedBoardingId] = useState("");
  const [selectedDroppingId, setSelectedDroppingId] = useState("");
  const [selectionNotice, setSelectionNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadBusAndLayout() {
      try {
        const searchResponse = await searchBus(request, controller.signal);
        const bus = (searchResponse.data.Result ?? []).find(
          (result) =>
            String(result.ResultIndex) === resultIndex &&
            String(result.SrdvIndex) === srdvIndex,
        );

        if (!bus) {
          throw new Error(
            "This bus is no longer available. Return to the results and choose another bus.",
          );
        }

        const traceId =
          searchResponse.data.TraceId || searchResponse.traceId;
        if (!traceId) {
          throw new Error("The bus search did not return a valid TraceId.");
        }

        const layoutResponse = await getBusSeatLayout(
          {
            TraceId: traceId,
            ResultIndex: bus.ResultIndex,
            SrdvIndex: bus.SrdvIndex ?? srdvIndex,
          },
          controller.signal,
        );

        if (controller.signal.aborted) return;
        setLoadedBus({ bus, layout: layoutResponse.data });
        const boardingPoints = bus.BoardingPoints ?? [];
        const droppingPoints = bus.DroppingPoints ?? [];
        setSelectedBoardingId(
          boardingPoints.find(
            (point: BusPoint) => pointKey(point) === initialBoardingId,
          )
            ? initialBoardingId
            : boardingPoints[0]
            ? pointKey(boardingPoints[0])
            : "",
        );
        setSelectedDroppingId(
          droppingPoints.find(
            (point: BusPoint) => pointKey(point) === initialDroppingId,
          )
            ? initialDroppingId
            : droppingPoints[0]
            ? pointKey(droppingPoints[0])
            : "",
        );
        const availableSeats = [
          ...getDeckRows(layoutResponse.data.Result).flat(),
          ...getDeckRows(layoutResponse.data.ResultUpperSeat).flat(),
        ].filter((seat) => isTrue(seat.SeatStatus));
        const restoredSeats = availableSeats.filter((seat) =>
          initialSelectedSeatKeys.includes(seatKey(seat)),
        );
        setSelectedSeats(restoredSeats);
        if (restoredSeats.length !== initialSelectedSeatKeys.length) {
          setSelectionNotice(
            "Some previously selected seats are no longer available. Please review your selection.",
          );
        }
      } catch (loadError: unknown) {
        if (controller.signal.aborted) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load seats for this bus.",
        );
      }
    }

    void loadBusAndLayout();
    return () => controller.abort();
  }, [
    request,
    resultIndex,
    srdvIndex,
    initialSelectedSeatKeys,
    initialBoardingId,
    initialDroppingId,
  ]);

  const lowerRows = useMemo(
    () => getDeckRows(loadedBus?.layout.Result),
    [loadedBus],
  );
  const upperRows = useMemo(
    () => getDeckRows(loadedBus?.layout.ResultUpperSeat),
    [loadedBus],
  );
  const currentRows = deck === "upper" && upperRows.length ? upperRows : lowerRows;
  const currentPoints =
    pointTab === "boarding"
      ? loadedBus?.bus.BoardingPoints ?? []
      : loadedBus?.bus.DroppingPoints ?? [];
  const selectedBoarding = loadedBus?.bus.BoardingPoints?.find(
    (point) => pointKey(point) === selectedBoardingId,
  );
  const selectedDropping = loadedBus?.bus.DroppingPoints?.find(
    (point) => pointKey(point) === selectedDroppingId,
  );
  const totalFare = selectedSeats.reduce(
    (total, seat) => total + Number(seat.SeatFare || 0),
    0,
  );
  const maxSeats = loadedBus?.bus.MaxSeatsPerTicket;
  const canContinue =
    selectedSeats.length > 0 &&
    !!selectedBoardingId &&
    !!selectedDroppingId;
  const resultsHref = `/bus/search?${new URLSearchParams({
    from,
    to,
    departure: request.DepartDate,
  }).toString()}`;

  function toggleSeat(seat: BusSeat) {
    setSelectionNotice("");
    const key = seatKey(seat);
    const selectedIndex = selectedSeats.findIndex(
      (selected) => seatKey(selected) === key,
    );
    if (selectedIndex >= 0) {
      setSelectedSeats((current) =>
        current.filter((selected) => seatKey(selected) !== key),
      );
      return;
    }
    if (maxSeats && selectedSeats.length >= maxSeats) {
      setSelectionNotice(`You can select up to ${maxSeats} seats.`);
      return;
    }
    setSelectedSeats((current) =>
      current.some((selected) => seatKey(selected) === key)
        ? current
        : [...current, seat],
    );
  }

  function continueToPassengers() {
    if (!loadedBus || !selectedBoarding || !selectedDropping || !canContinue) {
      return;
    }

    const params = new URLSearchParams({
      from,
      to,
      departure: request.DepartDate,
      resultIndex,
      srdvIndex,
      busName: loadedBus.bus.TravelsName || "Bus operator",
      busType: loadedBus.bus.BusType || "Bus",
      departureTime: loadedBus.bus.DepartureTime,
      arrivalTime: loadedBus.bus.ArrivalTime,
      boardingId: selectedBoardingId,
      boardingName: selectedBoarding.Name,
      boardingTime: selectedBoarding.Time || "",
      droppingId: selectedDroppingId,
      droppingName: selectedDropping.Name,
      droppingTime: selectedDropping.Time || "",
      selectedSeats: JSON.stringify(
        selectedSeats.map((seat) => ({
          key: seatKey(seat),
          name: seat.SeatName,
          deck: isTrue(seat.IsUpper) ? "Upper" : "Lower",
          fare: Number(seat.SeatFare),
        })),
      ),
    });

    router.push(`/bus/search/passengers?${params.toString()}`);
  }

  if (!loadedBus && !error) {
    return (
      <div
        role="status"
        aria-label="Loading bus seat layout"
        className="space-y-5"
      >
        <section className="rounded-2xl border border-[#EEE8F6] bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-3 w-28 rounded" />
              <Skeleton className="h-5 w-48 max-w-full rounded" />
            </div>
            <Skeleton className="h-7 w-32 rounded-full" />
          </div>
          <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-4 border-t border-[#F0ECF5] pt-4">
            <div className="space-y-2">
              <Skeleton className="h-6 w-16 rounded" />
              <Skeleton className="h-3 w-24 rounded" />
            </div>
            <Skeleton className="h-4 w-4 rounded-full" />
            <div className="space-y-2 justify-self-end">
              <Skeleton className="h-6 w-16 rounded" />
              <Skeleton className="h-3 w-24 rounded" />
            </div>
          </div>
        </section>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
          <section className="rounded-2xl border border-[#EEE8F6] bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-4 w-36 rounded" />
                <Skeleton className="h-3 w-52 max-w-full rounded" />
              </div>
              <Skeleton className="h-8 w-32 rounded-full" />
            </div>
            <div className="mx-auto max-w-[560px] rounded-[26px] border border-[#E8E2EF] p-5">
              <div className="mb-5 flex justify-between border-b border-dashed border-[#E6DFEC] pb-3">
                <Skeleton className="h-3 w-24 rounded" />
                <Skeleton className="h-3 w-14 rounded" />
              </div>
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, row) => (
                  <div
                    key={row}
                    className="grid grid-cols-6 gap-2 sm:grid-cols-8"
                  >
                    {Array.from({ length: row === 2 ? 4 : 6 }).map(
                      (_, seat) => (
                        <Skeleton
                          key={seat}
                          className="h-11 rounded-lg border border-[#E8E2EF]"
                        />
                      ),
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-5 flex justify-center border-t border-dashed border-[#E6DFEC] pt-3">
                <Skeleton className="h-3 w-24 rounded" />
              </div>
            </div>
            <div className="mt-5 flex gap-4 border-t border-[#F0ECF5] pt-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-3 w-16 rounded" />
              ))}
            </div>
          </section>
          <aside className="space-y-4">
            {[0, 1].map((section) => (
              <section
                key={section}
                className="rounded-2xl border border-[#EEE8F6] bg-white p-5"
              >
                <Skeleton className="h-4 w-40 rounded" />
                <Skeleton className="mt-4 h-9 w-full rounded-xl" />
                <div className="mt-3 space-y-2">
                  {Array.from({ length: section === 0 ? 3 : 2 }).map(
                    (_, row) => (
                      <Skeleton
                        key={row}
                        className="h-16 w-full rounded-xl"
                      />
                    ),
                  )}
                </div>
              </section>
            ))}
          </aside>
        </div>
      </div>
    );
  }

  if (error || !loadedBus) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
      >
        <p className="flex items-center gap-2 font-bold">
          <AlertCircle size={17} />
          Couldn&apos;t load this bus&apos;s seats
        </p>
        <p className="mt-2">{error || "Please choose a bus from the results."}</p>
        <Link
          href={resultsHref}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 font-bold text-white"
        >
          <ArrowLeft size={15} />
          Back to buses
        </Link>
      </div>
    );
  }

  const { bus, layout } = loadedBus;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#EEE8F6] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#817A91]">
              {bus.TravelsName || "Bus operator"}
            </p>
            <h1 className="mt-1 text-lg font-extrabold text-[#191526] sm:text-xl">
              {bus.BusType || "Bus"}
            </h1>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-[#F1E9FB] px-3 py-1.5 text-xs font-bold text-brand">
            <Armchair size={14} />
            {layout.AvailableSeats} seats available
          </div>
        </div>
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-[#F0ECF5] pt-4">
          <div>
            <p className="text-lg font-extrabold text-[#191526]">
              {formatTime(bus.DepartureTime)}
            </p>
            <p className="mt-0.5 text-xs text-[#777181]">{fromName}</p>
          </div>
          <ArrowRight size={17} className="text-brand" />
          <div className="text-right">
            <p className="text-lg font-extrabold text-[#191526]">
              {formatTime(bus.ArrivalTime)}
            </p>
            <p className="mt-0.5 text-xs text-[#777181]">{toName}</p>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
        <section className="min-w-0 rounded-2xl border border-[#EEE8F6] bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#191526]">
                Choose your seats
              </h2>
              <p className="mt-1 text-xs text-[#817A91]">
                Tap a seat to select it. Price is shown on each available seat.
              </p>
            </div>
            {upperRows.length > 0 && (
              <div
                role="tablist"
                aria-label="Bus deck"
                className="flex rounded-full bg-[#F3F0F7] p-1"
              >
                {(["lower", "upper"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={deck === value}
                    onClick={() => setDeck(value)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                      deck === value
                        ? "bg-white text-brand shadow-sm"
                        : "text-[#777181]"
                    }`}
                  >
                    {value} deck
                  </button>
                ))}
              </div>
            )}
          </div>

          <SeatMap
            rows={currentRows}
            selectedSeats={selectedSeats}
            onToggle={toggleSeat}
            maxSeats={maxSeats}
          />

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#F0ECF5] pt-4 text-[11px] font-semibold text-[#696573]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded border border-[#B9A8D9] bg-white" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-brand" />
              Selected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-[#E8E6EB]" />
              Booked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded border border-[#E79CB7] bg-[#FFF3F7]" />
              Ladies seat
            </span>
          </div>
          {selectionNotice && (
            <p role="status" className="mt-3 text-xs font-semibold text-[#A34E00]">
              {selectionNotice}
            </p>
          )}
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-[#EEE8F6] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-[#191526]">
                Boarding & drop-off
              </h2>
              <MapPin size={17} className="text-brand" />
            </div>
            <div
              role="tablist"
              aria-label="Choose stop type"
              className="mt-4 grid grid-cols-2 rounded-xl bg-[#F3F0F7] p-1"
            >
              {(["boarding", "dropping"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={pointTab === value}
                  onClick={() => setPointTab(value)}
                  className={`rounded-lg px-3 py-2 text-xs font-bold capitalize ${
                    pointTab === value
                      ? "bg-white text-brand shadow-sm"
                      : "text-[#777181]"
                  }`}
                >
                  {value === "boarding" ? "Boarding point" : "Drop-off point"}
                </button>
              ))}
            </div>

            {currentPoints.length > 0 ? (
              <div role="radiogroup" className="mt-3 max-h-[330px] space-y-2 overflow-y-auto pr-1">
                {currentPoints.map((point: BusPoint) => {
                  const selected =
                    pointTab === "boarding"
                      ? pointKey(point) === selectedBoardingId
                      : pointKey(point) === selectedDroppingId;
                  return (
                    <PointOption
                      key={pointKey(point)}
                      point={point}
                      selected={selected}
                      onSelect={() => {
                        if (pointTab === "boarding") {
                          setSelectedBoardingId(pointKey(point));
                        } else {
                          setSelectedDroppingId(pointKey(point));
                        }
                      }}
                    />
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-[#F8F7FC] p-3 text-xs text-[#777181]">
                No {pointTab === "boarding" ? "boarding" : "drop-off"} points were returned for this bus.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-[#EEE8F6] bg-white p-4 shadow-sm sm:p-5">
            <h2 className="text-base font-extrabold text-[#191526]">
              Your selection
            </h2>
            {selectedSeats.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedSeats.map((seat) => (
                  <span
                    key={seatKey(seat)}
                    className="rounded-full bg-[#F1E9FB] px-3 py-1.5 text-xs font-bold text-brand"
                  >
                    {seat.SeatName} - {formatFare(seat.SeatFare)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#817A91]">No seats selected yet.</p>
            )}

            <div className="mt-4 space-y-2 border-t border-[#F0ECF5] pt-3 text-xs">
              <div className="flex justify-between gap-3 text-[#696573]">
                <span>Boarding</span>
                <span className="max-w-[65%] truncate text-right font-semibold text-[#29243A]">
                  {selectedBoarding?.Name || "Choose a point"}
                </span>
              </div>
              <div className="flex justify-between gap-3 text-[#696573]">
                <span>Drop-off</span>
                <span className="max-w-[65%] truncate text-right font-semibold text-[#29243A]">
                  {selectedDropping?.Name || "Choose a point"}
                </span>
              </div>
            </div>
            <div className="mt-4 flex items-end justify-between border-t border-[#F0ECF5] pt-3">
              <span className="text-xs font-semibold text-[#696573]">
                Total for {selectedSeats.length}{" "}
                {selectedSeats.length === 1 ? "seat" : "seats"}
              </span>
              <span className="text-xl font-extrabold text-[#191526]">
                {formatFare(totalFare)}
              </span>
            </div>
            <button
              type="button"
              disabled={!canContinue}
              onClick={continueToPassengers}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-extrabold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              Continue
              <ArrowRight size={16} />
            </button>
            <Link
              href={resultsHref}
              className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-brand hover:underline"
            >
              <ArrowLeft size={13} />
              Back to bus results
            </Link>
          </section>
        </aside>
      </div>

      <div className="sr-only" aria-live="polite">
        {selectedSeats.length} seats selected.
      </div>
    </div>
  );
}

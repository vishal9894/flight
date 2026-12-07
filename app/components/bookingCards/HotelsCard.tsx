
"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import {
  MapPin,
  CalendarDays,
  Users,
  ArrowRight,
  Minus,
  Plus,
  ChevronDown,
} from "lucide-react";

import DropdownSelect from "../DropdownSelect";
import DatePickerModal from "../DatePickerModal";
import {FetchCities} from "../../services/hotels.service";



const DESTINATIONS = [
  "Goa",
  "Manali",
  "Jaipur",
  "Kerala",
  "Dubai",
  "Maldives",
  "Bangkok",
  "Singapore",
];

const PRICE_RANGES = [
  { label: "₹0–2,000", min: "0", max: "2000" },
  { label: "₹2,000–5,000", min: "2000", max: "5000" },
  { label: "₹5,000+", min: "5000", max: "" },
];

const COUNTRIES: Record<string, string> = {
  Goa: "India",
  Manali: "India",
  Jaipur: "India",
  Kerala: "India",
  Dubai: "United Arab Emirates",
  Maldives: "Maldives",
  Bangkok: "Thailand",
  Singapore: "Singapore",
};

// Date utilities
function dateInputValue(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getToday() {
  return dateInputValue(new Date());
}

function getTomorrow(value = getToday()) {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() + 1);
  return dateInputValue(date);
}

// Shared field styling
const fieldClass = `
  flex min-h-[92px] min-w-0
  cursor-pointer flex-col justify-center
  rounded-2xl border border-[#E5E1EB]
  bg-[#F7F5FA] px-4 py-3
  transition-colors hover:border-brand/40
  focus-within:border-brand
`;

const labelClass = `
  flex items-center gap-1
  text-xs font-semibold uppercase
  text-[#92909F]
`;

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
    <div className={fieldClass}>
      <span className={labelClass}>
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

// Main HotelsCard component
export default function HotelsCard() {
  const router = useRouter();

  const [destination, setDestination] = useState("Goa");

  const [checkIn, setCheckIn] = useState(getToday);

  const [checkOut, setCheckOut] = useState(() =>
    getTomorrow(),
  );

  const [rooms, setRooms] = useState(1);

  const [guests, setGuests] = useState(2);

  const [showGuests, setShowGuests] = useState(false);

  const [selectedPrice, setSelectedPrice] =
    useState<number | null>(null);

  const [error, setError] = useState("");

  // Handle check-in changes
  const handleCheckInChange = (value: string) => {
    setCheckIn(value);

    if (checkOut <= value) {
      setCheckOut(getTomorrow(value));
    }

    setError("");
  };

  // Handle hotel search
  const handleSearch = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!checkIn || checkIn < getToday()) {
      setError("Please select a valid check-in date.");
      return;
    }

    if (!checkOut || checkOut <= checkIn) {
      setError("Check-out must be after check-in.");
      return;
    }

    const price =
      selectedPrice !== null
        ? PRICE_RANGES[selectedPrice]
        : null;

    const params = new URLSearchParams({
      destination,
      checkIn,
      checkOut,
      rooms: String(rooms),
      guests: String(guests),
      roomType: "Standard",
      boardType: "Room Only",
      rating: "Any",
      minPrice: price?.min ?? "",
      maxPrice: price?.max ?? "",
    });

    setError("");
    setShowGuests(false);

    router.push(`/hotels/search?${params.toString()}`);
  };

  return (
    <section className="w-full rounded-3xl  bg-white p-4 sm:p-5">
      <form
        onSubmit={handleSearch}
        className="w-full"
      >
        {/* Main search fields */}
        <div className="grid grid-cols-2 items-stretch gap-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)]">

          {/* Destination field */}
          <div
            className={`${fieldClass} col-span-2 lg:col-span-1`}
          >
            <span className={labelClass}>
              <MapPin size={13} />
              City or property
            </span>

            <DropdownSelect
              label="Hotel destination"
              value={destination}
              options={DESTINATIONS}
              searchable
              modal
              modalTitle="Choose your destination"
              optionIcon="hotel"
              searchPlaceholder="Search destination"
              onChange={(value) => {
                setDestination(value);
                setError("");
              }}
              containerClassName="w-full"
              className="!h-auto !min-h-0 !justify-start !gap-1 !rounded-none !border-0 !bg-transparent !px-0 !py-0 !text-xl !font-extrabold !leading-tight !tracking-tight !text-[#191526] !shadow-none !ring-0 sm:!text-2xl"
            />

            <span className="truncate text-xs text-[#696573]">
              {COUNTRIES[destination]}
            </span>
          </div>

          {/* Check-in field */}
          <DateField
            label="Check-in"
            value={checkIn}
            min={getToday()}
            onChange={handleCheckInChange}
          />

          {/* Check-out field */}
          <DateField
            label="Check-out"
            value={checkOut}
            min={getTomorrow(checkIn)}
            onChange={(value) => {
              setCheckOut(value);
              setError("");
            }}
          />

          {/* Rooms and guests field */}
          <div className="relative col-span-2 min-w-0 lg:col-span-1">
            <button
              type="button"
              aria-expanded={showGuests}
              aria-controls="hotel-guests-panel"
              onClick={() =>
                setShowGuests((open) => !open)
              }
              className={`${fieldClass} h-full w-full text-left`}
            >
              <span className={labelClass}>
                <Users size={13} />
                Rooms & guests
              </span>

              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xl font-extrabold leading-tight tracking-tight text-[#191526] sm:text-2xl">
                  {rooms}{" "}
                  {rooms === 1 ? "Room" : "Rooms"}
                </span>

                <ChevronDown
                  size={15}
                  className={`shrink-0 text-[#92909F] transition-transform ${
                    showGuests ? "rotate-180" : ""
                  }`}
                />
              </div>

              <span className="text-xs text-[#696573]">
                {guests}{" "}
                {guests === 1 ? "Guest" : "Guests"}
              </span>
            </button>

            {/* Rooms and guests popup */}
            {showGuests && (
              <>
                {/* Outside click overlay */}
                <button
                  type="button"
                  aria-label="Close guest selector"
                  className="fixed inset-0 z-30 cursor-default"
                  onClick={() => setShowGuests(false)}
                />

                {/* Guest selection panel */}
                <div
                  id="hotel-guests-panel"
                  role="group"
                  aria-label="Choose rooms and guests"
                  className="absolute right-0 top-full z-40 mt-2 w-full max-w-[calc(100vw-2rem)] space-y-5 rounded-2xl border border-[#E5E1EB] bg-white p-4 shadow-[0_12px_36px_rgba(54,24,105,0.16)] sm:w-[300px]"
                >
                  {[
                    {
                      label: "Rooms",
                      description: "Number of rooms",
                      value: rooms,
                      setter: setRooms,
                      max: 5,
                    },
                    {
                      label: "Guests",
                      description: "Number of guests",
                      value: guests,
                      setter: setGuests,
                      max: 6,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#191526]">
                          {item.label}
                        </p>

                        <p className="text-xs text-[#696573]">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">

                        {/* Decrease button */}
                        <button
                          type="button"
                          aria-label={`Decrease ${item.label}`}
                          disabled={item.value <= 1}
                          onClick={() =>
                            item.setter(item.value - 1)
                          }
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F1E9FB] text-brand transition-colors hover:bg-[#E9DDF8] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus size={14} />
                        </button>

                        {/* Current count */}
                        <span
                          aria-live="polite"
                          className="w-4 text-center text-sm font-semibold text-[#514B60]"
                        >
                          {item.value}
                        </span>

                        {/* Increase button */}
                        <button
                          type="button"
                          aria-label={`Increase ${item.label}`}
                          disabled={
                            item.value >= item.max
                          }
                          onClick={() =>
                            item.setter(item.value + 1)
                          }
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F1E9FB] text-brand transition-colors hover:bg-[#E9DDF8] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => setShowGuests(false)}
                    className="h-10 w-full cursor-pointer rounded-xl bg-brand text-sm font-bold text-white transition-colors hover:bg-brand/90"
                  >
                    Done
                  </button>
                </div>
              </>
            )}
          </div>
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

        {/* Search button below fields */}
        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-brand px-8 text-sm font-bold text-white transition-all hover:bg-brand/90 active:scale-[0.98] sm:w-auto"
          >
            Search Hotels
            <ArrowRight size={18} />
          </button>
        </div>

        {/* Price filter section */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#EAE7EF] pt-5 sm:gap-3">
          <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-[#92909F]">
            Price per night
          </span>

          {PRICE_RANGES.map((range, index) => (
            <button
              key={range.label}
              type="button"
              aria-pressed={selectedPrice === index}
              onClick={() =>
                setSelectedPrice((current) =>
                  current === index ? null : index,
                )
              }
              className={`h-9 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors ${
                selectedPrice === index
                  ? "border-brand bg-brand text-white"
                  : "border-[#E5E1EB] bg-[#F7F5FA] text-[#191526] hover:border-brand/40"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </form>
    </section>
  );
}

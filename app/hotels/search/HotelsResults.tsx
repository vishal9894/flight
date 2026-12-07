"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  Check,
  ChevronDown,
  Coffee,
  Dumbbell,
  Heart,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Utensils,
  Waves,
  Wifi,
  X,
} from "lucide-react";

type Hotel = {
  id: number;
  name: string;
  area: string;
  distance: string;
  rating: number;
  ratingLabel: string;
  reviews: number;
  price: number;
  originalPrice: number;
  taxes: number;
  stars: number;
  propertyType: string;
  badges: string[];
  amenities: string[];
  image: string;
  breakfast: boolean;
  freeCancellation: boolean;
};

const HOTELS: Hotel[] = [
  {
    id: 1,
    name: "The Oberoi Udaivilas",
    area: "Lake Pichola",
    distance: "2.5 km from city center",
    rating: 4.9,
    ratingLabel: "Exceptional",
    reviews: 3240,
    price: 32000,
    originalPrice: 45000,
    taxes: 3840,
    stars: 5,
    propertyType: "Hotel",
    badges: ["Luxury", "Honeymoon special"],
    amenities: ["Free Wifi", "Pool", "Spa", "Restaurant", "Lake View"],
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=85",
    breakfast: true,
    freeCancellation: true,
  },
  {
    id: 2,
    name: "Taj Lake Palace",
    area: "Lake Pichola",
    distance: "In the middle of Lake Pichola",
    rating: 4.8,
    ratingLabel: "Superb",
    reviews: 2150,
    price: 48500,
    originalPrice: 60000,
    taxes: 5820,
    stars: 5,
    propertyType: "Hotel",
    badges: ["Heritage", "Iconic stay"],
    amenities: ["Free Wifi", "Pool", "Boat Ride", "Dining"],
    image:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=85",
    breakfast: true,
    freeCancellation: false,
  },
  {
    id: 3,
    name: "Raffles Udaipur",
    area: "Udaisagar Lake",
    distance: "12 km from city center",
    rating: 4.7,
    ratingLabel: "Fabulous",
    reviews: 890,
    price: 28000,
    originalPrice: 35000,
    taxes: 3360,
    stars: 5,
    propertyType: "Resort",
    badges: ["Modern", "Island oasis"],
    amenities: ["Free Wifi", "Spa", "Bar", "Gym"],
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=85",
    breakfast: false,
    freeCancellation: true,
  },
  {
    id: 4,
    name: "Trident Udaipur",
    area: "Lake Pichola",
    distance: "3 km from city center",
    rating: 4.6,
    ratingLabel: "Excellent",
    reviews: 1640,
    price: 14500,
    originalPrice: 19000,
    taxes: 1740,
    stars: 5,
    propertyType: "Hotel",
    badges: ["Family favourite"],
    amenities: ["Free Wifi", "Pool", "Restaurant", "Gym"],
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85",
    breakfast: true,
    freeCancellation: true,
  },
  {
    id: 5,
    name: "Aurika, Udaipur",
    area: "Kodiyat Road",
    distance: "8 km from city center",
    rating: 4.5,
    ratingLabel: "Wonderful",
    reviews: 760,
    price: 12500,
    originalPrice: 16000,
    taxes: 1500,
    stars: 5,
    propertyType: "Resort",
    badges: ["Hilltop views"],
    amenities: ["Free Wifi", "Pool", "Spa", "Restaurant"],
    image:
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85",
    breakfast: false,
    freeCancellation: true,
  },
  {
    id: 6,
    name: "The Leela Palace Udaipur",
    area: "Lake Pichola",
    distance: "2 km from city center",
    rating: 4.9,
    ratingLabel: "Exceptional",
    reviews: 1920,
    price: 39000,
    originalPrice: 52000,
    taxes: 4680,
    stars: 5,
    propertyType: "Heritage",
    badges: ["Palace hotel", "Lake views"],
    amenities: ["Free Wifi", "Pool", "Spa", "Lake View", "Dining"],
    image:
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=85",
    breakfast: true,
    freeCancellation: false,
  },
];

const POPULAR_FILTERS = [
  { label: "Breakfast included", key: "breakfast" },
  { label: "Free cancellation", key: "freeCancellation" },
  { label: "Lake view", key: "lakeView" },
  { label: "5 star properties", key: "fiveStar" },
] as const;

const AMENITIES = ["Swimming pool", "Spa", "Gym", "Bathtub"];
const PROPERTY_TYPES = ["Hotel", "Resort", "Homestay", "Heritage"];

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(value: string) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function FilterCheckbox({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1.5 text-sm text-[#5E5873]">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-4 accent-[#4F2BD0]"
      />
      <span className="flex-1">{label}</span>
      {count !== undefined && (
        <span className="rounded-md bg-[#F3F1F8] px-1.5 py-0.5 text-[10px] font-semibold text-[#8E88A3]">
          {count}
        </span>
      )}
    </label>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-2 flex items-center justify-between text-sm font-bold text-[#29243A]">
      {children}
      <ChevronDown size={14} className="text-[#8E88A3]" />
    </h3>
  );
}

function amenityIcon(amenity: string) {
  if (amenity.toLowerCase().includes("wifi")) return <Wifi size={12} />;
  if (amenity.toLowerCase().includes("pool")) return <Waves size={12} />;
  if (amenity.toLowerCase().includes("spa")) return <Sparkles size={12} />;
  if (amenity.toLowerCase().includes("gym")) return <Dumbbell size={12} />;
  if (amenity.toLowerCase().includes("restaurant") || amenity.toLowerCase().includes("dining")) {
    return <Utensils size={12} />;
  }
  return <Check size={12} />;
}

export default function HotelsResults({
  destination,
  checkIn,
  checkOut,
  rooms,
  guests,
}: {
  destination: string;
  checkIn: string;
  checkOut: string;
  rooms: string;
  guests: string;
}) {
  const [sortBy, setSortBy] = useState("recommended");
  const [maxBudget, setMaxBudget] = useState(50000);
  const [selectedPopular, setSelectedPopular] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [availabilityHotel, setAvailabilityHotel] = useState<Hotel | null>(null);

  const filteredHotels = useMemo(() => {
    const results = HOTELS.filter((hotel) => {
      if (hotel.price > maxBudget) return false;
      if (selectedPopular.includes("breakfast") && !hotel.breakfast) return false;
      if (selectedPopular.includes("freeCancellation") && !hotel.freeCancellation) return false;
      if (selectedPopular.includes("lakeView") && !hotel.amenities.includes("Lake View")) return false;
      if (selectedPopular.includes("fiveStar") && hotel.stars !== 5) return false;
      if (
        selectedAmenities.some((amenity) => {
          const amenityName = amenity.toLowerCase().replace("swimming pool", "pool");
          return !hotel.amenities.some((item) => item.toLowerCase().includes(amenityName));
        })
      ) {
        return false;
      }
      if (selectedTypes.length && !selectedTypes.includes(hotel.propertyType)) return false;
      return true;
    });

    switch (sortBy) {
      case "price-low":
        return results.sort((a, b) => a.price - b.price);
      case "price-high":
        return results.sort((a, b) => b.price - a.price);
      case "rating":
        return results.sort((a, b) => b.rating - a.rating);
      default:
        return results;
    }
  }, [maxBudget, selectedAmenities, selectedPopular, selectedTypes, sortBy]);

  const toggleItem = (
    value: string,
    values: string[],
    setValues: (next: string[]) => void,
  ) => {
    setValues(
      values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value],
    );
  };

  const resetFilters = () => {
    setMaxBudget(50000);
    setSelectedPopular([]);
    setSelectedAmenities([]);
    setSelectedTypes([]);
  };

  const searchDates = [formatDate(checkIn), formatDate(checkOut)]
    .filter(Boolean)
    .join(" – ");

  return (
    <main className="min-h-screen bg-[#F7F7FB] pb-12">
      <div className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE7EF] bg-white px-4 py-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#5E5873]">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#1E1930]">
              <MapPin size={15} className="text-brand" />
              {destination}
            </span>
            {searchDates && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={15} />
                {searchDates}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <BedDouble size={15} />
              {rooms} {rooms === "1" ? "room" : "rooms"} · {guests}{" "}
              {guests === "1" ? "guest" : "guests"}
            </span>
          </div>
          <span className="text-xs font-semibold text-brand">Hotel stays</span>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[244px_minmax(0,1fr)]">
          <aside className={`${showFilters ? "block" : "hidden"} lg:block`}>
            <div className="mb-4 overflow-hidden rounded-2xl border border-[#E5E1EB] bg-white p-2 shadow-sm">
              <div
                className="relative flex h-[88px] items-center justify-center overflow-hidden rounded-xl bg-cover bg-center"
                style={{
                  backgroundImage:
                    "linear-gradient(0deg, rgba(20,18,30,.56), rgba(20,18,30,.05)), url(https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=700&q=80)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setMapOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#1E1930] shadow-md transition hover:bg-brand-soft"
                >
                  <MapPin size={13} className="text-brand" />
                  Show on map
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E1EB] bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b border-[#F0EEF4] pb-3">
                <h2 className="font-display text-lg font-extrabold text-[#1E1930]">
                  Filters
                </h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[11px] font-bold uppercase tracking-wide text-brand hover:text-brand-hover"
                >
                  Reset
                </button>
              </div>

              <section className="border-b border-[#F0EEF4] pb-4">
                <SectionHeading>Budget (per night)</SectionHeading>
                <input
                  type="range"
                  min={8000}
                  max={50000}
                  step={1000}
                  value={maxBudget}
                  onChange={(event) => setMaxBudget(Number(event.target.value))}
                  aria-label="Maximum budget per night"
                  className="mt-2 w-full accent-[#4F2BD0]"
                />
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#8E88A3]">
                  <span className="rounded-lg border border-[#EAE7EF] px-2 py-1">
                    Min ₹8k
                  </span>
                  <span className="rounded-lg border border-[#EAE7EF] px-2 py-1">
                    Max {formatPrice(maxBudget)}
                  </span>
                </div>
              </section>

              <section className="border-b border-[#F0EEF4] py-4">
                <SectionHeading>Popular filters</SectionHeading>
                {POPULAR_FILTERS.map((filter, index) => (
                  <FilterCheckbox
                    key={filter.key}
                    label={filter.label}
                    count={[12, 8, 5, 15][index]}
                    checked={selectedPopular.includes(filter.key)}
                    onChange={() =>
                      toggleItem(filter.key, selectedPopular, setSelectedPopular)
                    }
                  />
                ))}
              </section>

              <section className="border-b border-[#F0EEF4] py-4">
                <SectionHeading>Amenities</SectionHeading>
                {AMENITIES.map((amenity) => (
                  <FilterCheckbox
                    key={amenity}
                    label={amenity}
                    checked={selectedAmenities.includes(amenity)}
                    onChange={() =>
                      toggleItem(amenity, selectedAmenities, setSelectedAmenities)
                    }
                  />
                ))}
              </section>

              <section className="pt-4">
                <SectionHeading>Property type</SectionHeading>
                {PROPERTY_TYPES.map((type) => (
                  <FilterCheckbox
                    key={type}
                    label={type}
                    checked={selectedTypes.includes(type)}
                    onChange={() => toggleItem(type, selectedTypes, setSelectedTypes)}
                  />
                ))}
              </section>
            </div>
          </aside>

          <section aria-label="Hotel search results" className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-xl font-extrabold text-[#1E1930] sm:text-2xl">
                  Recommended for you
                </h1>
                <p className="mt-0.5 text-xs text-[#8E88A3]">
                  {filteredHotels.length} properties found
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  aria-expanded={showFilters}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E5E1EB] bg-white px-3 text-sm font-semibold text-[#5E5873] lg:hidden"
                >
                  <SlidersHorizontal size={15} />
                  Filters
                </button>
                <label className="flex h-10 items-center gap-2 rounded-xl border border-[#E5E1EB] bg-white px-3 text-xs text-[#8E88A3]">
                  <span className="hidden sm:inline">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    aria-label="Sort hotels"
                    className="max-w-[150px] cursor-pointer bg-transparent text-xs font-bold text-[#1E1930] outline-none"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="price-low">Price: low to high</option>
                    <option value="price-high">Price: high to low</option>
                    <option value="rating">Top rated</option>
                  </select>
                </label>
              </div>
            </div>

            {filteredHotels.length ? (
              <div className="space-y-5">
                {filteredHotels.map((hotel) => (
                  <article
                    key={hotel.id}
                    className="overflow-hidden rounded-[24px] border border-[#ECEAF1] bg-white p-2.5 shadow-[0_8px_24px_rgba(27,24,44,0.045)] transition-shadow hover:shadow-[0_12px_30px_rgba(27,24,44,0.09)] sm:p-3"
                  >
                    <div className="grid gap-4 md:grid-cols-[minmax(245px,38%)_minmax(0,1fr)]">
                      <div
                        role="img"
                        aria-label={hotel.name}
                        className="relative min-h-[220px] overflow-hidden rounded-[18px] bg-cover bg-center sm:min-h-[250px]"
                        style={{
                          backgroundImage: `linear-gradient(0deg, rgba(13,15,28,.32), rgba(13,15,28,.02) 55%), url("${hotel.image}")`,
                        }}
                      >
                        <div className="absolute left-3 top-3 flex max-w-[78%] flex-wrap gap-1.5">
                          {hotel.badges.map((badge) => (
                            <span
                              key={badge}
                              className="rounded-full bg-white/80 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-[#413A54] backdrop-blur-sm"
                            >
                              {badge}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          aria-label={
                            favorites.includes(hotel.id)
                              ? `Remove ${hotel.name} from saved hotels`
                              : `Save ${hotel.name}`
                          }
                          aria-pressed={favorites.includes(hotel.id)}
                          onClick={() =>
                            setFavorites((previous) =>
                              previous.includes(hotel.id)
                                ? previous.filter((id) => id !== hotel.id)
                                : [...previous, hotel.id],
                            )
                          }
                          className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white backdrop-blur-sm transition hover:bg-white hover:text-brand"
                        >
                          <Heart
                            size={17}
                            fill={favorites.includes(hotel.id) ? "currentColor" : "none"}
                          />
                        </button>
                        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1">
                          <span className="size-2 rounded-full bg-white" />
                          <span className="size-2 rounded-full bg-white/50" />
                        </div>
                      </div>

                      <div className="flex min-w-0 flex-col px-1 pb-1 sm:px-2 sm:py-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div
                              aria-label={`${hotel.rating} out of 5 stars`}
                              className="mb-1 flex gap-0.5 text-[#FFBC19]"
                            >
                              {Array.from({ length: 5 }).map((_, index) => (
                                <span key={index} aria-hidden="true">
                                  ★
                                </span>
                              ))}
                            </div>
                            <h2 className="font-display text-lg font-extrabold leading-tight text-[#1E1930] sm:text-xl">
                              {hotel.name}
                            </h2>
                          </div>
                          <div className="shrink-0 text-right">
                            <span className="inline-flex rounded-lg bg-[#4F46E5] px-2 py-1 text-sm font-extrabold text-white">
                              {hotel.rating.toFixed(1)}
                            </span>
                            <p className="mt-1 text-[9px] font-bold uppercase text-[#5E5873]">
                              {hotel.ratingLabel}
                            </p>
                            <p className="text-[9px] text-[#8E88A3]">
                              {hotel.reviews.toLocaleString("en-IN")} reviews
                            </p>
                          </div>
                        </div>

                        <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-[#747087]">
                          <MapPin size={12} className="shrink-0 text-brand" />
                          <span>{hotel.area}, {destination}</span>
                          <span className="text-[#B6B1C2]">·</span>
                          <span>{hotel.distance}</span>
                        </p>

                        <div className="my-3 h-px bg-[#F0EEF4]" />

                        <div className="flex flex-wrap gap-1.5">
                          {hotel.amenities.map((amenity) => (
                            <span
                              key={amenity}
                              className="inline-flex items-center gap-1.5 rounded-md border border-[#EAE7EF] bg-[#FAFAFC] px-2 py-1 text-[10px] font-medium text-[#686378]"
                            >
                              {amenityIcon(amenity)}
                              {amenity}
                            </span>
                          ))}
                        </div>

                        <div className="mt-auto pt-4">
                          {hotel.price < hotel.originalPrice && (
                            <span className="mb-1 inline-flex rounded bg-[#E4F8EF] px-2 py-1 text-[9px] font-bold text-[#0F9D6E]">
                              Early bird deal
                            </span>
                          )}
                          <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-[#F7F8FA] p-3 sm:px-4 sm:py-3">
                            <div>
                              <div className="flex items-baseline gap-2">
                                <span className="font-display text-2xl font-extrabold leading-none text-[#1E1930]">
                                  {formatPrice(hotel.price)}
                                </span>
                                <span className="text-xs text-[#9A96A7] line-through">
                                  {formatPrice(hotel.originalPrice)}
                                </span>
                              </div>
                              <p className="mt-1 text-[10px] text-[#777386]">
                                + {formatPrice(hotel.taxes)} taxes/fees
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setAvailabilityHotel(hotel)}
                              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#151525] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                            >
                              View availability
                              <ArrowRight size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-[#EAE7EF] bg-white px-6 py-14 text-center">
                <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <SlidersHorizontal size={20} />
                </div>
                <h2 className="font-display text-lg font-bold text-[#1E1930]">
                  No stays match these filters
                </h2>
                <p className="mt-1 text-sm text-[#747087]">
                  Try adjusting your budget or clearing a filter.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-full bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-hover"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      {(mapOpen || availabilityHotel) && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211832]/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setMapOpen(false);
              setAvailabilityHotel(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="hotel-dialog-title"
            className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="hotel-dialog-title" className="font-display text-xl font-extrabold text-[#1E1930]">
                  {mapOpen ? `Stays in ${destination}` : "Room availability"}
                </h2>
                <p className="mt-1 text-sm text-[#747087]">
                  {mapOpen
                    ? "Explore these popular stays around your destination."
                    : availabilityHotel?.name}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => {
                  setMapOpen(false);
                  setAvailabilityHotel(null);
                }}
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#747087] hover:bg-[#F4F2F8]"
              >
                <X size={18} />
              </button>
            </div>
            {mapOpen ? (
              <div className="space-y-2">
                {HOTELS.slice(0, 4).map((hotel, index) => (
                  <div key={hotel.id} className="flex items-center gap-3 rounded-xl bg-[#F8F7FC] p-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#1E1930]">{hotel.name}</p>
                      <p className="text-xs text-[#747087]">{hotel.area}</p>
                    </div>
                    <span className="text-sm font-extrabold text-[#1E1930]">{formatPrice(hotel.price)}</span>
                  </div>
                ))}
              </div>
            ) : availabilityHotel && (
              <div className="rounded-2xl border border-[#EAE7EF] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-[#1E1930]">Deluxe room</p>
                    <p className="mt-1 text-xs text-[#747087]">
                      {rooms} {rooms === "1" ? "room" : "rooms"} · {guests}{" "}
                      {guests === "1" ? "guest" : "guests"}
                      {searchDates ? ` · ${searchDates}` : ""}
                    </p>
                  </div>
                  {availabilityHotel.breakfast && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E4F8EF] px-2.5 py-1 text-[10px] font-bold text-[#0F9D6E]">
                      <Coffee size={12} />
                      Breakfast included
                    </span>
                  )}
                </div>
                <div className="my-4 h-px bg-[#F0EEF4]" />
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-2xl font-extrabold text-[#1E1930]">
                      {formatPrice(availabilityHotel.price)}
                      <span className="ml-1 text-xs font-medium text-[#747087]">/ night</span>
                    </p>
                    <p className="mt-1 text-xs text-[#747087]">Taxes and fees extra</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F9D6E]">
                    <Check size={14} />
                    {availabilityHotel.freeCancellation ? "Free cancellation" : "Limited availability"}
                  </span>
                </div>
              </div>
            )}
            {mapOpen && (
              <div className="mt-4 rounded-xl bg-[#F7F5FA] px-4 py-3 text-xs text-[#747087]">
                Map preview · Prices shown are sample nightly rates.
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

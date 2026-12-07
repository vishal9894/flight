import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
    ArrowRight,
    CalendarDays,
    Clock3,
    MapPin,
    Plane,
} from "lucide-react";
import FlightCard from "../../components/bookingCards/FlightCard";
import { AIRPORT_MAP } from "../../data/airports";
import { routeSlug } from "../../data/flight/flightRoot";

type RoutePageProps = {
    params: Promise<{ slug: string }>;
};

function citySlug(city: string) {
    return city.toLowerCase().replace(/\s+/g, "-");
}

function getRoute(slug: string) {
    const routeMarker = "-to-";
    const markerIndex = slug.indexOf(routeMarker);
    if (markerIndex < 1) return null;

    const originName = slug.slice(0, markerIndex);
    const destinationName = slug.slice(markerIndex + routeMarker.length);
    if (!originName || !destinationName) return null;

    const entries = Object.entries(AIRPORT_MAP);
    const originEntry = entries.find(([, airport]) =>
        citySlug(airport.city) === originName
    );
    const destinationEntry = entries.find(([, airport]) =>
        citySlug(airport.city) === destinationName
    );

    if (!originEntry || !destinationEntry || originEntry[0] === destinationEntry[0]) {
        return null;
    }

    return {
        originCode: originEntry[0],
        origin: originEntry[1],
        destinationCode: destinationEntry[0],
        destination: destinationEntry[1],
    };
}

export async function generateMetadata({ params }: RoutePageProps): Promise<Metadata> {
    const { slug } = await params;
    const route = getRoute(slug);
    if (!route) return { title: "Flight Route | Paymm" };

    const title = `Flights from ${route.origin.city} to ${route.destination.city}`;
    const description = `Book cheap flights from ${route.origin.city} to ${route.destination.city}. Compare airlines, fares and flight schedules on Paymm.`;

    return {
        title,
        description,
        alternates: {
            canonical: `https://www.paymm.in/flights/${slug}`,
        },
        openGraph: {
            title,
            description,
            url: `https://www.paymm.in/flights/${slug}`,
            type: "website",
        },
    };
}

export default async function FlightRoutePage({ params }: RoutePageProps) {
    const { slug } = await params;
    const route = getRoute(slug);
    if (!route) notFound();

    const originCity = route.origin.city;
    const destinationCity = route.destination.city;
    const routeTitle = `${originCity} to ${destinationCity}`;

    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.paymm.in" },
                    { "@type": "ListItem", position: 2, name: "Flights", item: "https://www.paymm.in/flights" },
                    { "@type": "ListItem", position: 3, name: routeTitle, item: `https://www.paymm.in/flights/${slug}` },
                ],
            },
            {
                "@type": "FlightRoute",
                name: routeTitle,
                departureAirport: {
                    "@type": "Airport",
                    name: route.origin.name,
                    iataCode: route.originCode,
                },
                arrivalAirport: {
                    "@type": "Airport",
                    name: route.destination.name,
                    iataCode: route.destinationCode,
                },
            },
        ],
    };

    const fareRows = [
        { month: "February", weekday: "Tue", fare: "₹5,850", status: "Low" },
        { month: "March", weekday: "Wed", fare: "₹6,120", status: "Low" },
        { month: "April", weekday: "Thu", fare: "₹6,480", status: "Moderate" },
        { month: "May", weekday: "Mon", fare: "₹7,250", status: "High" },
        { month: "June", weekday: "Tue", fare: "₹6,920", status: "Moderate" },
    ];

    const nearbyRoutes = [
        ["DEL", "BLR"],
        ["DEL", "HYD"],
        ["DEL", "GOI"],
        ["DEL", "DXB"],
        ["BOM", "GOI"],
        ["BOM", "HYD"],
        ["BOM", "BLR"],
        ["BOM", "DXB"],
    ]
        .map(([from, to]) => ({
            slug: routeSlug(from, to),
            name: `${AIRPORT_MAP[from].city} to ${AIRPORT_MAP[to].city}`,
        }))
        .filter((item) => item.slug !== slug)
        .slice(0, 6);

    return (
        <main className="min-h-screen bg-[#f5f6fa] text-[#172033]">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <header className="relative overflow-hidden bg-[#101b52] px-4 pt-28 pb-12 text-white">
                <div className="absolute inset-0 opacity-15 [background:radial-gradient(circle_at_20%_20%,#8da2ff_0,transparent_35%),radial-gradient(circle_at_85%_80%,#3150b5_0,transparent_30%)]" />
                <div className="relative mx-auto max-w-[960px] text-center">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#b9c6ff]">
                        Flight Route
                    </p>
                    <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                        Book Flights from {originCity} to {destinationCity}
                    </h1>

                    <div className="mx-auto mt-7 rounded-2xl bg-white p-3 text-left text-ink shadow-[0_18px_50px_rgba(4,12,50,0.28)] sm:p-5">
                        <FlightCard
                            initialSearch={{
                                from: route.originCode,
                                to: route.destinationCode,
                                departure: new Date().toISOString().slice(0, 10),
                                tripType: "One Way",
                                passengers: 1,
                                travelClass: "Economy",
                                fareType: "Regular",
                            }}
                        />
                    </div>
                </div>
            </header>

            <div className="mx-auto grid  max-w-7xl gap-7 px-4 py-9 lg:grid-cols-[minmax(0,1fr)_250px] lg:px-6">
                <div className="min-w-0 space-y-10">
                    <article className="space-y-5">
                        <h2 className="text-xl font-extrabold">
                            Flights from {originCity} to {destinationCity}: Guide
                        </h2>
                        <p className="text-sm leading-7 text-slate-600">
                            Looking for {routeTitle} flights? Paymm helps you compare available
                            airline fares, schedules and travel options before you book. {originCity}
                            is served by {route.origin.name} ({route.originCode}), while{" "}
                            {destinationCity} is served by {route.destination.name} ({route.destinationCode}).
                        </p>

                        <h3 className="pt-3 text-lg font-bold">
                            About {routeTitle} Flights
                        </h3>
                        <p className="text-sm leading-7 text-slate-600">
                            This popular route offers frequent direct and connecting flight options.
                            Departures are available throughout the day, with fares changing based on
                            season, weekday and booking window. Compare options before choosing the
                            best combination of price and travel time.
                        </p>

                        <h3 className="pt-3 text-lg font-bold">
                            How to Find Cheap Flights
                        </h3>
                        <p className="text-sm leading-7 text-slate-600">
                            Booking early and travelling on Tuesday or Wednesday can help reduce the
                            total fare. Use the search above to compare one-way and round-trip prices,
                            then select a flight that fits your schedule.
                        </p>
                    </article>

                    <section>
                        <h2 className="mb-5 text-xl font-extrabold">
                            {originCity} to {destinationCity} Route Overview
                        </h2>
                        <div className="grid gap-3 sm:grid-cols-3">
                            {[
                                { icon: Clock3, label: "Average flight", value: "Approx. 2h 15m" },
                                { icon: CalendarDays, label: "Best day", value: "Tuesday" },
                                { icon: MapPin, label: "Popular airport", value: route.destinationCode },
                            ].map((item) => (
                                <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-4">
                                    <item.icon size={16} className="mb-3 text-[#6147d9]" />
                                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                        {item.label}
                                    </p>
                                    <p className="mt-1 text-sm font-bold">{item.value}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h2 className="mb-5 text-xl font-extrabold">
                            Typical Fare Trends
                        </h2>
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-xs text-slate-500">
                                    <tr>
                                        <th className="px-4 py-3">Month</th>
                                        <th className="px-4 py-3">Best day</th>
                                        <th className="px-4 py-3">Typical fare</th>
                                        <th className="px-4 py-3">Trend</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {fareRows.map((row) => (
                                        <tr key={row.month} className="border-t border-slate-100">
                                            <td className="px-4 py-3">{row.month}</td>
                                            <td className="px-4 py-3">{row.weekday}</td>
                                            <td className="px-4 py-3 font-bold">{row.fare}</td>
                                            <td className="px-4 py-3">
                                                <span className={row.status === "Low" ? "text-emerald-600" : "text-amber-600"}>
                                                    {row.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-xl font-extrabold">Airport Guide</h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-xl border border-slate-200 bg-white p-5">
                                <p className="mb-2 flex items-center gap-2 text-sm font-bold">
                                    <Plane size={15} className="text-[#6147d9]" />
                                    Departure: {route.originCode}
                                </p>
                                <p className="text-sm leading-6 text-slate-600">
                                    {route.origin.name} serves {originCity}. Arrive at least two hours
                                    before domestic departures.
                                </p>
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-white p-5">
                                <p className="mb-2 flex items-center gap-2 text-sm font-bold">
                                    <Plane size={15} className="rotate-90 text-[#6147d9]" />
                                    Arrival: {route.destinationCode}
                                </p>
                                <p className="text-sm leading-6 text-slate-600">
                                    {route.destination.name} serves {destinationCity}. Check the terminal
                                    and onward transport before departure.
                                </p>
                            </div>
                        </div>
                    </section>
                </div>

                <aside className="space-y-5">
                    <div className="rounded-2xl bg-[#6047e8] p-5 text-white">
                        <h2 className="text-sm font-extrabold">Save on Your {originCity}–{destinationCity} Flight</h2>
                        <p className="mt-3 text-xs leading-5 text-[#efedff]">
                            Compare live fares and find the most convenient flight.
                        </p>
                        <a
                            href={`/flights/search?from=${route.originCode}&to=${route.destinationCode}&departure=&tripType=One%20Way&passengers=1&travelClass=Economy&fareType=Regular`}
                            className="mt-4 flex items-center justify-between rounded-lg bg-white px-3 py-2.5 text-xs font-bold text-[#6047e8]"
                        >
                            Search flights
                            <ArrowRight size={14} />
                        </a>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <h2 className="text-sm font-extrabold">Related Routes</h2>
                        <ul className="mt-3 space-y-2.5">
                            {nearbyRoutes.map((item) => (
                                <li key={item.slug}>
                                    <a
                                        href={`/flights/${item.slug}`}
                                        className="text-xs font-medium text-slate-600 hover:text-[#6047e8]"
                                    >
                                        {item.name} flights
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>
            </div>

            <section className="border-t border-slate-200 bg-white px-4 py-10">
                <div className="mx-auto max-w-[960px]">
                    <h2 className="text-xl font-extrabold">
                        Best Time to Visit {destinationCity}
                    </h2>
                    <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600">
                        Pick travel dates outside major holidays and local events for better fares.
                        Midweek departures generally offer more choices at lower prices, while
                        advance booking gives you the widest selection of airlines and timings.
                    </p>
                </div>
            </section>
        </main>
    );
}

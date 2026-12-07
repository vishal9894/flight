"use client";

import { type FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bus,
  Check,
  ChevronRight,
  Coins,
  Hotel,
  MessageCircle,
  Plane,
  Plus,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Wallet,
} from "lucide-react";
import { FaApple, FaGooglePlay } from "react-icons/fa";
import FlightCard from "./components/bookingCards/FlightCard";
import HotelsCard from "./components/bookingCards/HotelsCard";
import RechargeCard from "./components/bookingCards/RechargeCard";
import BillPayCard from "./components/bookingCards/BillPayCard";
import BusCard from "./components/bookingCards/BusCard";
import { COMPANY } from "./data/company";
import { fetchBlogPosts } from "./services/blog.service";

const SERVICES = [
  {
    name: "Flights",
    icon: Plane,
    tint: "bg-[#EDE5FF] text-[#620BD6]",
  },
  {
    name: "Hotels",
    icon: Hotel,
    tint: "bg-[#FFE9E3] text-[#C2410C]",
  },
  {
    name: "Buses",
    icon: Bus,
    tint: "bg-[#E0F5F1] text-[#0E7C66]",
  },
  {
    name: "Recharge",
    icon: Smartphone,
    tint: "bg-[#FFF5D6] text-[#B58A12]",
  },
  {
    name: "Bill Pay",
    icon: ReceiptText,
    tint: "bg-[#E3F0FF] text-[#2563EB]",
  },
];

const BOOKING_SHORTCUTS = [
  {
    name: "Recharge",
    detail: "Prepaid, postpaid & DTH",
    href: "/downloads",
    icon: Smartphone,
    tint: "bg-[#FFF5D6] text-[#B58A12]",
  },
  {
    name: "Bill Pay",
    detail: "Electricity, gas,FASTag ",
    href: "/downloads",
    icon: ReceiptText,
    tint: "bg-[#E3F0FF] text-[#2563EB]",
  },
  {
    name: "Wallet",
    detail: "Instant refunds ",
    href: "/downloads",
    icon: Wallet,
    tint: "bg-[#F1E9FB] text-[#620BD6]",
  },
  {
    name: "Paymm Coins",
    detail: "Earn on every booking",
    href: "/packages",
    icon: Sparkles,
    tint: "bg-[#FFF1E6] text-[#C2410C]",
  },
];

const OFFERS = [
  {
    eyebrow: "FLIGHTS",
    title: "Flat ₹300 off on your next trip",
    detail: "Find your seat and enjoy a little extra savings.",
    code: "FLYMORE",
    tint: "from-[#F2ECFF] to-white",
    badge: "New user",
  },
  {
    eyebrow: "HOTELS",
    title: "Stay somewhere wonderful",
    detail: "Unlock special prices on handpicked stays.",
    code: "STAYHAPPY",
    tint: "from-[#FFF0EA] to-white",
    badge: "Up to 25% off",
  },
  {
    eyebrow: "BUSES",
    title: "Your next road trip starts here",
    detail: "Save on bus tickets to your favourite places.",
    code: "RIDE EASY",
    tint: "from-[#E8F7F2] to-white",
    badge: "Extra savings",
  },
  {
    eyebrow: "PAYMENTS",
    title: "A little reward for every recharge",
    detail: "Recharge, pay bills and collect rewards.",
    code: "PAYMM PERKS",
    tint: "from-[#FFF8E7] to-white",
    badge: "Paymm perks",
  },
];

const DESTINATIONS = [
  {
    name: "Goa",
    note: "Sun, sand & slow days",
    image: "https://picsum.photos/seed/paymm-goa/800/900",
  },
  {
    name: "Manali",
    note: "A little closer to the clouds",
    image: "https://picsum.photos/seed/paymm-manali/800/900",
  },
  {
    name: "Jaipur",
    note: "Colour around every corner",
    image: "https://picsum.photos/seed/paymm-jaipur/800/900",
  },
  {
    name: "Kochi",
    note: "Find your way to the coast",
    image: "https://picsum.photos/seed/paymm-kochi/800/900",
  },
];

const POPULAR_ROUTES = [
  { from: "New Delhi", to: "Mumbai", slug: "new-delhi-to-mumbai" },
  { from: "Mumbai", to: "New Delhi", slug: "mumbai-to-new-delhi" },
  { from: "New Delhi", to: "Bengaluru", slug: "new-delhi-to-bengaluru" },
  { from: "Bengaluru", to: "Mumbai", slug: "bengaluru-to-mumbai" },
  { from: "Mumbai", to: "Goa", slug: "mumbai-to-goa" },
];

const TRUST_POINTS = [
  {
    title: "Live fares, no markup games",
    detail:
      "Airline and operator inventory in real time. Bus tickets carry zero convenience fee.",
    icon: ShieldCheck,
    tint: "bg-[#F1E9FB] text-[#620BD6]",
  },
  {
    title: "Instant refund to wallet",
    detail:
      "Cancel or fail a booking and wallet payments come back the same minute.",
    icon: Wallet,
    tint: "bg-[#E3F0FF] text-[#2563EB]",
  },
  {
    title: "PayMM Coins on every booking",
    detail:
      "Earn coins on flights, buses and recharges; spend them on your next trip..",
    icon: Coins,
    tint: "bg-[#E3F7EF] text-[#0F9D6E]",
  },
  {
    title: "Real support",
    detail:
      "Phone Mon–Sat, 9:00 AM – 6:00 PM IST, email 7 days a week, WhatsApp ticket delivery.",
    icon: Smartphone,
    tint: "bg-[#FFF4D6] text-[#B8860B]",
  },
];

const STATS = [
  { value: "All major airlines", label: "domestic & international" },
  { value: "Lakhs of hotels", label: "across India & abroad" },
  { value: "1,000+", label: "with live seat maps" },
  { value: "₹0", label: "convenience fee on buses" },
];

const JOURNEY_HIGHLIGHTS = [
  {
    name: "Aditi Sharma",
    address: "Delhi",
    star: 5,
    details:
      "“Booking my weekly Delhi–Mumbai flight has never been easier. Paymm compares prices instantly and the ₹200 discount shows up without any code.”",
  },
  {
    name: "Vikram Malhotra",
    address: "Bengaluru",
    star: 5,
    details:
      "“As a business traveller between Bengaluru and Delhi, the instant GST invoice and fast loading are exactly what I need.”",
  },
  {
    name: "Priya Nair",
    address: "Kochi",
    star: 5,
    details:
      "“Found the cheapest flights for our family trip from Kochi to Goa. Completely transparent — zero hidden fees, and support actually picks up.”",
  },
];

const FAQ_CATEGORIES = [
  "About Paymm",
  "Bookings",
  "Payments & refunds",
  "Wallet & cards",
  "Recharge",
];

const HOME_FAQS = [
  {
    category: "About Paymm",
    question: "Is Paymm the same as Paytm?",
    answer:
      "No. Paymm (P-A-Y-M-M, paymm.in) is an independent Indian travel booking company based in Patna, Bihar. It is not Paytm, is not owned by One97 Communications or any other payments company, and has no business relationship with Paytm. Paymm is run by PAYMM ADVISORY PRIVATE LIMITED (GSTIN 10AAMCP7167L1Z1).",
  },
  {
    category: "About Paymm",
    question: "What is Paymm?",
    answer:
      "Paymm is an Indian travel booking app and website (paymm.in) for flights, hotels and intercity buses, with mobile recharge, DTH and bill payments in the same app. It is available on Google Play and the App Store.",
  },
  {
    category: "About Paymm",
    question: "Is Paymm safe to book with?",
    answer:
      "Paymm is a GST-registered company based in Patna, Bihar. Every flight ticket carries the airline PNR, payments go through PhonePe and PayU or the Paymm wallet, failed bookings are refunded automatically, and support is on the phone Mon–Sat, 9:00 AM – 6:00 PM IST and by email 7 days a week.",
  },
  {
    category: "Bookings",
    question: "How do I cancel a bus ticket?",
    answer:
      "Open the ticket under My bus bookings and tap Cancel ticket. The operator’s cancellation charge (shown on the bus card before you pay) is deducted and the rest is refunded to your original payment method.",
  },
  {
    category: "Bookings",
    question: "Can I modify a flight booking?",
    answer:
      "Date and route changes go through our support team, who file the change request with the airline and share the fare difference before confirming.",
  },
  {
    category: "Bookings",
    question: "Do you charge convenience fees?",
    answer:
      "Bus tickets have no convenience fee at all. Flights carry a ₹150 per-passenger fee, offset by a flat ₹200 instant discount on every booking.",
  },
  {
    category: "Payments & refunds",
    question: "How fast are refunds?",
    answer:
      "Wallet payments are refunded to the wallet instantly. UPI, card and net-banking refunds reach the bank in 5–7 working days after the airline or operator processes them.",
  },
  {
    category: "Payments & refunds",
    question: "Can I pay with UPI?",
    answer:
      "Yes — PhonePe, Google Pay, Paytm and any UPI app, plus debit/credit cards and net banking. Card details are handled by the payment gateway, never stored by Paymm.",
  },

  {
    category: "Wallet & cards",
    question: "What are PayMM Coins and how do I redeem them?",
    answer:
      "Coins are rewards credited after every completed booking or recharge (1 coin = ₹1). They unlock after the journey and can be applied at checkout in the app, up to a cap per booking.",
  },
  {
    category: "Wallet & cards",
    question: "Where is my wallet balance?",
    answer:
      "Your wallet is shared between the app and the website — sign in with the same mobile number and the balance shows at checkout.",
  },
  {
    category: "Recharge",
    question: "Which operators are supported?",
    answer:
      "Jio, Airtel, Vi and BSNL prepaid/postpaid plus Tata Play, Dish TV, Airtel Digital TV and other DTH providers, with live plan lists in the app.",
  },
];



type ServiceTab = "flights" | "hotels" | "buses" | "recharge" | "billpay";

interface HomeBlogPost {
  slug: string;
  title: string;
  coverImage: {
    url: string;
    alt: string;
  };
  category: {
    name: string;
  };
  publishedAt: string;
}

function formatBlogDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function SectionHeading({
  id,
  eyebrow,
  title,
  detail,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  detail?: string;
}) {
  return (
    <div className="mb-5">
      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] eyebrow sm:text-[11px]">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="font-display text-3xl font-black  tracking-tight text-[#191526] sm:text-3xl"
      >
        {title}
      </h2>
      {detail && (
        <p className="mt-1 max-w-xl text-sm font-medium leading-relaxed text-[#696573] sm:text-base">
          {detail}
        </p>
      )}
    </div>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<ServiceTab>("flights");
  const [faqCategory, setFaqCategory] = useState("About Paymm");
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [fareAlertPhone, setFareAlertPhone] = useState("");
  const [fareAlertError, setFareAlertError] = useState("");
  const [blogPosts, setBlogPosts] = useState<HomeBlogPost[]>([]);

  useEffect(() => {
    let isActive = true;

    const loadBlogPosts = async () => {
      try {
        const response = await fetchBlogPosts(1, 3);
        if (isActive) {
          setBlogPosts((response?.data ?? []).slice(0, 3));
        }
      } catch (error) {
        console.error("Failed to load homepage blog posts:", error);
      }
    };

    void loadBlogPosts();

    return () => {
      isActive = false;
    };
  }, []);

  const handleFareAlertSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const mobileNumber = fareAlertPhone.replace(/\D/g, "");

    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      setFareAlertError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    const supportNumber = COMPANY.phoneTel.replace(/\D/g, "");
    const message = `Hi Paymm Support, I would like to know about fare-drop alerts on WhatsApp. My mobile number is ${mobileNumber}.`;
    const whatsappUrl = `https://wa.me/${supportNumber}?text=${encodeURIComponent(message)}`;
    window.location.assign(whatsappUrl);
  };

  const visibleFaqs = HOME_FAQS.filter(
    (faq) => faqCategory === "All questions" || faq.category === faqCategory,
  );

  return (
    <div className="min-h-screen bg-lav font-sans">
      <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_top,#E9DFF8_0%,#F8F7FC_65%)] px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-12 lg:pb-16 lg:pt-16">
        <div
          className="pointer-events-none absolute right-[4%] top-40 hidden h-56 w-44 rotate-6 overflow-hidden rounded-2xl border border-hair shadow-[0_20px_50px_rgba(79,43,208,0.15)] xl:block"
          aria-hidden="true"
        >
          <img
            src="https://picsum.photos/seed/goa-beach/352/448"
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-brand/10" />
        </div>
        <div
          className="pointer-events-none absolute right-[12%] top-72 hidden h-44 w-36 -rotate-6 overflow-hidden rounded-2xl border border-hair shadow-[0_20px_50px_rgba(79,43,208,0.15)] xl:block"
          aria-hidden="true"
        >
          <img
            src="https://picsum.photos/seed/himachal-mountain/288/352"
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-brand/10" />
        </div>

        <div className="relative z-10 mx-auto max-w-275 space-y-12 px-4 pt-12 pb-12 sm:space-y-16 sm:px-6 sm:pb-8 lg:space-y-20">
          <h1 className="mb-4 text-center font-display text-xl font-extrabold tracking-tight text-[#191526] sm:mb-6 sm:text-2xl">
            Book flights, hotels &amp; bus tickets at the lowest fares
          </h1>

          <div className="rounded-[22px] border border-white bg-white p-3 shadow-[0_24px_60px_-20px_rgba(98,11,214,0.16)] sm:rounded-[24px] sm:p-5">
            <nav
              aria-label="Booking services"
              className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-[#EAE7EF] pb-2 sm:gap-2 sm:pb-3"
            >
              {SERVICES.map((service) => {
                const Icon = service.icon;
                const tabKey = service.name
                  .toLowerCase()
                  .replace(" ", "") as ServiceTab;
                const isActive = activeTab === tabKey;

                return (
                  <button
                    key={service.name}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveTab(tabKey)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1.5 text-[11px] font-semibold transition-colors sm:gap-2 sm:px-3 sm:py-2 sm:text-sm ${
                      isActive
                        ? "bg-[#EEE6FA] text-brand"
                        : "text-[#514B60] hover:bg-[#F7F5FA]"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-lg sm:h-7 sm:w-7 ${service.tint}`}
                    >
                      <Icon size={15} strokeWidth={1.8} />
                    </span>
                    {service.name}
                  </button>
                );
              })}
            </nav>

            {activeTab === "flights" && <FlightCard />}
            {activeTab === "hotels" && <HotelsCard />}
            {activeTab === "buses" && <BusCard />}
            {activeTab === "recharge" && <RechargeCard />}
            {activeTab === "billpay" && <BillPayCard />}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-275 space-y-12 px-4 pb-12 sm:space-y-16 sm:px-6 sm:pb-16 lg:space-y-20">
        <section aria-labelledby="book-everything">
          <SectionHeading
            id="book-everything"
            eyebrow="Everything you book"
            title="One app for the whole trip"
          />

          <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
            <Link
              href="/flights"
              className="group relative flex h-70 overflow-hidden rounded-2xl bg-[#25145F] text-white shadow-sm sm:h-70"
            >
              <img
                src="https://picsum.photos/seed/paymm-flight-city/1280/850"
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-linear-to-r from-[#21104D]/90 via-[#21104D]/40 to-transparent" />
              <div className="relative flex w-full flex-col items-start justify-between p-4 sm:p-6">
                <span className="rounded-full bg-gold-soft px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-[#8A5A00]">
                  Most booked
                </span>
                <div>
                  <span className="mb-1 flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                    <Plane size={17} />
                  </span>
                  <h3 className="font-display text-2xl font-black sm:text-3xl">
                    Flights
                  </h3>
                  <p className="mt-1 max-w-70 text-sm font-medium leading-relaxed text-white/85 sm:text-base">
                    Big plans or quick getaways. Find your way there for less.
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-extrabold text-gold-bright">
                    Explore flights <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </Link>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {[
                {
                  name: "Hotels",
                  detail: "Lakhs of stays, accross India with pay-at-checkout rates.",
                  href: "/hotels/search",
                  icon: Hotel,
                  tint: "bg-[#FFE9E3] text-[#C2410C]",
                },
                {
                  name: "Buses",
                  detail: "Live seats maps . no convenience fee . instant m-ticket",
                  href: "/bus",
                  icon: Bus,
                  tint: "bg-[#E0F5F1] text-[#0E7C66]",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="group flex h-full min-h-24 items-center gap-3 rounded-2xl border border-[#EEEAF4] bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-md"
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.tint}`}
                    >
                      <Icon size={19} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-extrabold text-[#191526]">
                        {item.name}
                      </span>
                      <span className="mt-0.5 block text-xs font-medium leading-relaxed text-[#696573]">
                        {item.detail}
                      </span>
                    </span>
                    <ChevronRight
                      size={16}
                      className="shrink-0 text-[#92909F] transition group-hover:translate-x-0.5 group-hover:text-brand"
                    />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {BOOKING_SHORTCUTS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex h-full min-h-18 items-center gap-2 rounded-xl border border-[#EEEAF4] bg-white p-3 transition hover:border-brand/25 hover:shadow-sm"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.tint}`}
                  >
                    <Icon size={15} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-extrabold text-[#191526]">
                      {item.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] font-medium text-[#696573] sm:text-[11px]">
                      {item.detail}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="offers">
          <div className="flex items-end justify-between gap-3">
            <SectionHeading
              id="offers"
              eyebrow="Offers & deals"
              title="Savings that are actually on"
            />
            <Link
              href="/packages"
              className="mb-5 hidden shrink-0 items-center gap-1 text-xs font-bold text-brand sm:inline-flex"
            >
              See all offers <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="no-scrollbar grid auto-cols-[minmax(230px,1fr)] grid-flow-col gap-3 overflow-x-auto pb-2 lg:grid-flow-row lg:grid-cols-4">
            {OFFERS.map((offer) => (
              <article
                key={offer.title}
                className={`relative flex h-47.5 flex-col overflow-hidden rounded-2xl border border-[#EEEAF4] bg-linear-to-br ${offer.tint} p-4`}
              >
                <span className="mb-3 inline-flex w-fit rounded-full bg-white/80 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-[#514B60]">
                  {offer.badge}
                </span>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.13em] text-brand">
                  {offer.eyebrow}
                </p>
                <h3 className="mt-1 line-clamp-2 text-base font-black leading-snug text-[#191526]">
                  {offer.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs font-medium leading-relaxed text-[#696573]">
                  {offer.detail}
                </p>
                <span className="mt-auto inline-flex w-fit rounded-md border border-dashed border-brand/40 bg-white/70 px-2 py-1 text-[9px] font-bold tracking-wide text-brand">
                  {offer.code}
                </span>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="destinations"
          className="grid gap-6 lg:grid-cols-[1fr_1fr] py-10 lg:gap-10"
        >
          <div>
            <SectionHeading
              id="destinations"
              eyebrow="Trending destinations"
              title="Where India is going this season"
            />
            <div className="grid grid-cols-2  gap-2">
              {DESTINATIONS.map((destination) => (
                <Link
                  key={destination.name}
                  href="/flights"
                  className="group relative aspect-[0.9] overflow-hidden rounded-xl bg-[#E9E3F2]"
                >
                  <img
                    src={destination.image}
                    alt={`${destination.name} travel inspiration`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/5 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                    <h3 className="text-base font-black">{destination.name}</h3>
                    <p className="mt-0.5 text-[10px] font-medium text-white/85">
                      {destination.note}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] eyebrow">
                Popular flight routes
              </h3>
              <div className="divide-y divide-[#EEEAF4] overflow-hidden rounded-xl border border-[#EEEAF4] bg-white">
                {POPULAR_ROUTES.map((route) => (
                  <Link
                    key={route.slug}
                    href={`/flights/${route.slug}`}
                    className="flex items-center text-[14px] justify-between gap-3 px-3 py-3 font-bold text-gray-900 transition hover:bg-lav"
                  >
                    <span className="min-w-0 truncate">
                      {route.from} to {route.to}
                    </span>
                    <span className="shrink-0 text-brand">Explore →</span>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] eyebrow">
                Popular bus routes
              </h3>
              <div className="flex flex-wrap  gap-2">
                {POPULAR_ROUTES.map((route) => (
                  <Link
                    key={route.slug}
                    href={`/buses/${route.slug}`}
                    className="rounded-full border border-[#E9E3F2] bg-white px-3 py-1.5 text-[12px] font-bold text-gray-900 transition hover:border-brand/40 hover:text-brand"
                  >
                    {route.from} to {route.to}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="trust">
          <SectionHeading
            id="trust"
            eyebrow="Why Paymm"
            title="Calm booking, honest pricing"
          />

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <article
                  key={point.title}
                  className="h-full min-h-36.25 rounded-2xl border border-[#EEEAF4] bg-white p-4"
                >
                  <span
                    className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${point.tint}`}
                  >
                    <Icon size={17} />
                  </span>
                  <h3 className="text-sm font-extrabold text-[#191526]">
                    {point.title}
                  </h3>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#696573]">
                    {point.detail}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="h-full min-h-14.5 rounded-xl bg-[#F1EDFA] px-3 py-3 text-center"
              >
                <p className="text-base font-black text-brand">{stat.value}</p>
                <p className="mt-0.5 text-[10px] font-medium text-[#696573]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-brand via-[#38179D] to-[#24105E] px-5 py-6 text-white sm:px-8 sm:py-8 lg:px-10">
          <div className="absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-[#9B7CF5]/20 blur-3xl" />
          <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto]">
            <div className="max-w-lg">
              <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.16em] text-[#D4C7FF]">
                Paymm app
              </p>
              <h2 className="font-display text-2xl font-black leading-tight sm:text-3xl">
                Everything travel, in your pocket.
              </h2>
              <p className="mt-2 max-w-md text-sm font-medium leading-relaxed text-white/80">
                Book flights, hotels and buses, recharge and pay bills. Enjoy
                seamless wallet payments, instant refunds and earn{" "}
                <span className="font-semibold text-amber-400">
                  PayMM Coins
                </span>{" "}
                on every booking.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/downloads"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-[10px] font-bold text-[#25145F] transition hover:bg-[#F1E9FB]"
                >
                  <FaGooglePlay size={13} /> Google Play
                </Link>
                <Link
                  href="/downloads"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-2 text-[10px] font-bold text-white transition hover:bg-white/15"
                >
                  <FaApple size={14} /> App Store
                </Link>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[9px] text-white/65">
                <Check size={12} /> Free to download · Easy to use
              </p>
            </div>

            <div aria-hidden="true" className="hidden items-end gap-3 sm:flex">
              {[0, 1].map((phone) => (
                <div
                  key={phone}
                  className={`w-25 rounded-[22px] border-[5px] border-[#171329] bg-[#0F0D19] p-2 shadow-2xl ${
                    phone === 0 ? "h-44" : "h-37.5"
                  }`}
                >
                  <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-white/20" />
                  <div className="grid grid-cols-2 gap-1.5">
                    {[Plane, Hotel, Bus, Wallet].map((Icon, index) => (
                      <span
                        key={index}
                        className={`flex h-7 items-center justify-center rounded-md ${
                          index === 0 ? "bg-brand" : "bg-white/10"
                        }`}
                      >
                        <Icon size={12} />
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 rounded-md bg-brand px-1.5 py-2 text-[7px] font-bold">
                    Your next trip
                  </div>
                  <div className="mt-2 space-y-1">
                    <div className="h-1 rounded bg-white/15" />
                    <div className="h-1 w-2/3 rounded bg-white/10" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="traveller-notes">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHeading
              id="traveller-notes"
              eyebrow="Loved by travellers"
              title="What people say after booking"
            />
            <a
              href={COMPANY.profiles.trustpilot}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-5 inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline"
            >
              Read traveller reviews <ArrowUpRight size={14} />
            </a>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {JOURNEY_HIGHLIGHTS.map((highlight) => {
              const initials = highlight.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <article
                  key={highlight.name}
                  className={`h-full rounded-2xl border border-[#EEEAF4] bg-white p-4 sm:p-5 ${
                    JOURNEY_HIGHLIGHTS.length === 1
                      ? "sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-2xl lg:col-span-3"
                      : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F1E9FB] text-xs font-extrabold text-brand">
                      {initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-extrabold text-[#191526]">
                        {highlight.name}
                      </h3>
                      <p className="text-[11px] text-[#696573]">
                        {highlight.address}
                      </p>
                    </div>
                    <span
                      aria-label={`${highlight.star} out of 5 stars`}
                      className="flex shrink-0 items-center gap-0.5 text-gold"
                    >
                      {Array.from({ length: highlight.star }, (_, index) => (
                        <Star
                          key={index}
                          size={13}
                          fill="currentColor"
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  </div>
                  <blockquote className="mt-4 text-xs leading-relaxed text-[#514B60] sm:text-sm">
                    {highlight.details}
                  </blockquote>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="home-faqs" className="">
          <SectionHeading
            id="home-faqs"
            eyebrow="FAQ"
            title="Questions, answered"
          />

          <div
            role="group"
            aria-label="Filter frequently asked questions"
            className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1"
          >
            {FAQ_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={faqCategory === category}
                onClick={() => {
                  setFaqCategory(category);
                  setOpenFaq(null);
                }}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-bold transition-colors ${
                  faqCategory === category
                    ? "border-brand  text-brand"
                    : "border-[#E9E3F2] bg-white text-[#514B60] hover:border-brand/40 hover:text-brand"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="grid items-start gap-2 md:grid-cols-2">
            {visibleFaqs.map((faq, index) => {
              const answerId = `home-faq-answer-${index}`;
              const isOpen = openFaq === faq.question;

              return (
                <article
                  key={faq.question}
                  className="overflow-hidden rounded-xl border border-[#EEEAF4] bg-white"
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      onClick={() =>
                        setOpenFaq((currentFaq) =>
                          currentFaq === faq.question ? null : faq.question,
                        )
                      }
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-bold text-[#191526] sm:text-sm ${
                        isOpen ? "border-b border-[#E6E2EB]" : ""
                      }`}
                    >
                      {faq.question}
                      <Plus
                        size={15}
                        className={`shrink-0 text-brand transition-transform ${
                          isOpen ? "rotate-45" : ""
                        }`}
                      />
                    </button>
                  </h3>
                  <div
                    id={answerId}
                    hidden={!isOpen}
                    className="border-t border-[#F0ECF5] px-4 py-3 text-xs leading-relaxed text-[#696573]"
                  >
                    {faq.answer}
                  </div>
                </article>
              );
            })}
          </div>

          <Link
            href="/contact"
            className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline"
          >
            <MessageCircle size={14} />
            Still have a question? Contact support
          </Link>
        </section>

        <section aria-labelledby="home-blog">
          <div className="flex items-end justify-between gap-3">
            <SectionHeading
              id="home-blog"
              eyebrow="Travel stories"
              title="From the blog"
            />
            <Link
              href="/blog"
              className="mb-5 inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-brand hover:underline"
            >
              View all articles <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {blogPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group h-full overflow-hidden rounded-xl border border-[#EEEAF4] bg-white transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="aspect-[1.8] overflow-hidden bg-[#E9E3F2]">
                  <img
                    src={post.coverImage.url}
                    alt={post.coverImage.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#F1E9FB] px-2 py-1 text-[9px] font-bold text-brand">
                      {post.category.name}
                    </span>
                    <span className="text-[9px] text-[#92909F]">
                      {formatBlogDate(post.publishedAt)}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold leading-snug text-[#191526] group-hover:text-brand">
                    {post.title}
                  </h3>
                  <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-brand">
                    Read article <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="whatsapp-fare-alerts"
          className="grid gap-3 rounded-2xl border border-[#DCEFEA] bg-[#EFF9F6] p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6 sm:p-8"
        >
          <div>
            <h2
              id="whatsapp-fare-alerts"
              className="text-[30px] font-extrabold text-[#191526]"
            >
              Get fare-drop alerts on WhatsApp
            </h2>
            <p className="mt-1 text-[14px] text-[#696573]">
              One message when fares on your routes fall. No spam, unsubscribe
              anytime.
            </p>
          </div>
          <form
            onSubmit={handleFareAlertSubmit}
            className="flex w-full   gap-2 sm:max-w-97.5 sm:flex-row"
          >
            <label className="sr-only" htmlFor="fare-alert-mobile">
              Mobile number
            </label>
            <input
              id="fare-alert-mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              placeholder="10-digit mobile number"
              value={fareAlertPhone}
              onChange={(event) => {
                setFareAlertPhone(
                  event.target.value.replace(/\D/g, "").slice(0, 10),
                );
                setFareAlertError("");
              }}
              required
              className="h-10 min-w-0 flex-1 rounded-full border border-[#DCEFEA] bg-white px-4 text-xs text-[#191526] outline-none placeholder:text-[#92909F] focus:border-brand focus:ring-2 focus:ring-brand/10"
            />
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-brand px-4 text-xs font-bold text-white transition-colors hover:bg-brand-hover"
            >
              <MessageCircle size={14} />
              Ask on WhatsApp
            </button>
          </form>
        </section>
      </div>
      <section className="  w-full bg-white py-14 px-4 md:px-6 border-t border-hair">
        <div className="max-w-275 mx-auto space-y-6 text-ink-2 text-sm md:text-base leading-relaxed">
          <h2 className="font-display text-2xl font-extrabold text-ink tracking-tight">
            Book flights, hotels and bus tickets online with Paymm
          </h2>
          <p>
            Paymm is an Indian travel and payments app that puts flights,
            hotels, bus tickets, mobile recharges and bill payments behind one
            login and one wallet. Flight fares come straight from airline
            systems and are shown side by side, with a flat instant discount on
            every domestic booking. Bus tickets use live seat maps from
            thousands of daily departures and carry no convenience fee. Hotel
            stays cover lakhs of properties across India and abroad.
          </p>
          <h3 className="font-extrabold text-ink text-lg">
            Why travellers choose Paymm
          </h3>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Live, transparent pricing:</strong> the fare you see on
              the seat map or flight card is the fare you pay, with taxes
              included.
            </li>
            <li>
              <strong>Secure payments:</strong> UPI, cards, net banking and
              Paymm wallet through a PCI-DSS compliant gateway; Paymm never
              stores card details.
            </li>
            <li>
              <strong>Human support:</strong> phone support{" "}
              {COMPANY.support.phoneHours} and email support seven days a week
              for changes, cancellations and invoices.
            </li>
            <li>
              <strong>Rewards:</strong> PayMM Coins on every completed booking
              and recharge, plus refer-and-earn for you and your friends.
            </li>
          </ul>
          <h3 className="font-extrabold text-ink text-lg">Popular routes</h3>
          <p>
            Popular flight routes include{" "}
            <Link
              href="/flights/new-delhi-to-mumbai"
              className="text-brand underline"
            >
              Delhi to Mumbai
            </Link>
            ,{" "}
            <Link
              href="/flights/bengaluru-to-new-delhi"
              className="text-brand underline"
            >
              Bangalore to Delhi
            </Link>{" "}
            and{" "}
            <Link
              href="/flights/new-delhi-to-goa"
              className="text-brand underline"
            >
              Delhi to Goa
            </Link>
            ; popular bus routes include{" "}
            <Link href="/bus/delhi-to-manali" className="text-brand underline">
              Delhi to Manali
            </Link>
            ,{" "}
            <Link href="/bus/mumbai-to-goa" className="text-brand underline">
              Mumbai to Goa
            </Link>{" "}
            and{" "}
            <Link
              href="/bus/bangalore-to-chennai"
              className="text-brand underline"
            >
              Bangalore to Chennai
            </Link>
            . Browse{" "}
            <Link href="/flights" className="text-brand underline">
              all flight routes
            </Link>{" "}
            or{" "}
            <Link href="/bus" className="text-brand underline">
              all bus routes
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}

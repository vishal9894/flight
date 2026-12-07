"use client";

import {
  useEffect,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import axios from "axios";
import Link from "next/link";
import DropdownSelect from "../../components/DropdownSelect";
import DatePickerModal from "../../components/DatePickerModal";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  RefreshCw,
  Plane,
  Briefcase,
  ShieldCheck,
  Users,
  Contact,
  Mail,
  Armchair,
  Utensils,
  Luggage,
  Info,
  LockKeyhole,
  ChevronDown,
} from "lucide-react";
import Skeleton from "../../components/Skeleton";
import { getFlightFareQuote ,getFlightTerms } from "../../services/flight.service";
import type {
  Fare,
  FareQuoteResponse,
  FlightsDetailsProps,
  Journey,
  Passenger,
  Quote,
  TermsField,
  TboSegment,
} from "../../types/flights";
const emptyPassenger = (): Passenger => ({
  title: "",
  firstName: "",
  lastName: "",
  gender: "",
  dob: "",
  passport: "",
  pan: "",
  passportExpiry: "",
  passportCountry: "",
});
const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";
const field =
  "mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#620BD6] focus:ring-2 focus:ring-[#620BD6]/10";
const label = "block text-xs font-medium text-slate-600";
function record(v: unknown): Record<string, unknown> | undefined {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : undefined;
}
const SAFE_FARE_RULE_TAGS = new Set([
  "br",
  "b",
  "div",
  "em",
  "i",
  "li",
  "ol",
  "p",
  "span",
  "strong",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "u",
  "ul",
]);

function safeFareRuleStyle(element: HTMLElement): CSSProperties {
  const style = element.style;
  const safeStyle: CSSProperties = {};
  const safeColor = (value: string) =>
    /^#[\da-f]{3,8}$/i.test(value) ||
    /^(black|white|red|green|blue|transparent)$/i.test(value);

  if (safeColor(style.color)) safeStyle.color = style.color;
  if (safeColor(style.backgroundColor)) {
    safeStyle.backgroundColor = style.backgroundColor;
  }
  if (/^(left|center|right|justify)$/i.test(style.textAlign)) {
    safeStyle.textAlign = style.textAlign as CSSProperties["textAlign"];
  }
  if (/^(collapse|separate)$/i.test(style.borderCollapse)) {
    safeStyle.borderCollapse =
      style.borderCollapse as CSSProperties["borderCollapse"];
  }
  if (/^(?:\d{1,3}%|\d{1,4}px|auto)$/i.test(style.width)) {
    safeStyle.width = style.width;
  }
  if (/^(?:\d{1,2}(?:px|pt|em|rem|%)|small|medium|large)$/i.test(style.fontSize)) {
    safeStyle.fontSize = style.fontSize;
  }
  if (/^(?:normal|bold|[1-9]00)$/i.test(style.fontWeight)) {
    safeStyle.fontWeight = style.fontWeight as CSSProperties["fontWeight"];
  }
  if (/^[a-zA-Z0-9\s,'"-]{1,80}$/.test(style.fontFamily)) {
    safeStyle.fontFamily = style.fontFamily;
  }

  return safeStyle;
}

function safeSpanAttribute(element: Element, attribute: "colspan" | "rowspan") {
  const value = element.getAttribute(attribute);
  if (!value || !/^\d{1,2}$/.test(value)) return undefined;
  const span = Number(value);
  return span >= 1 && span <= 20 ? span : undefined;
}

function renderFareRuleNode(node: Node, key: string): ReactNode {
  if (node.nodeType === 3) return node.textContent;
  if (node.nodeType !== 1) return null;

  const element = node as HTMLElement;
  const tag = element.tagName.toLowerCase();
  if (["script", "style", "iframe", "object", "svg", "math"].includes(tag)) {
    return null;
  }

  const children = Array.from(element.childNodes).map((child, index) =>
    renderFareRuleNode(child, `${key}-${index}`),
  );
  if (!SAFE_FARE_RULE_TAGS.has(tag)) return children;

  const style = safeFareRuleStyle(element);
  switch (tag) {
    case "br":
      return <br key={key} />;
    case "table":
      return (
        <table key={key} style={style} className="mb-4 border-collapse text-left">
          {children}
        </table>
      );
    case "thead":
      return <thead key={key} style={style}>{children}</thead>;
    case "tbody":
      return <tbody key={key} style={style}>{children}</tbody>;
    case "tfoot":
      return <tfoot key={key} style={style}>{children}</tfoot>;
    case "tr":
      return <tr key={key} style={style}>{children}</tr>;
    case "th":
      return (
        <th
          key={key}
          style={style}
          colSpan={safeSpanAttribute(element, "colspan")}
          rowSpan={safeSpanAttribute(element, "rowspan")}
          className="border border-slate-300 p-2 align-top"
        >
          {children}
        </th>
      );
    case "td":
      return (
        <td
          key={key}
          style={style}
          colSpan={safeSpanAttribute(element, "colspan")}
          rowSpan={safeSpanAttribute(element, "rowspan")}
          className="border border-slate-300 p-2 align-top"
        >
          {children}
        </td>
      );
    case "div":
      return <div key={key} style={style}>{children}</div>;
    case "p":
      return <p key={key} style={style}>{children}</p>;
    case "span":
      return <span key={key} style={style}>{children}</span>;
    case "strong":
    case "b":
      return <strong key={key} style={style}>{children}</strong>;
    case "em":
    case "i":
      return <em key={key} style={style}>{children}</em>;
    case "u":
      return <u key={key} style={style}>{children}</u>;
    case "ul":
      return <ul key={key} style={style} className="list-disc pl-5">{children}</ul>;
    case "ol":
      return <ol key={key} style={style} className="list-decimal pl-5">{children}</ol>;
    case "li":
      return <li key={key} style={style}>{children}</li>;
    default:
      return children;
  }
}

function FareRuleHtml({ html }: { html: string }) {
  const [content, setContent] = useState<ReactNode>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const parsed = new DOMParser().parseFromString(html, "text/html");
      setContent(
        Array.from(parsed.body.childNodes).map((node, index) =>
          renderFareRuleNode(node, `rule-${index}`),
        ),
      );
    });

    return () => window.cancelAnimationFrame(frame);
  }, [html]);

  return (
    <div className="max-w-full overflow-x-auto text-sm leading-relaxed">
      {content}
    </div>
  );
}
function containsFareRuleHtml(value: string) {
  return /<\/?(?:table|thead|tbody|tr|th|td|br)\b/i.test(value);
}
function getTermsResponseError(value: unknown): string | undefined {
  const root = record(value);
  const data = record(root?.data);
  const raw = record(root?.rawTboResponse) ?? record(data?.rawTboResponse);
  const apiError = record(raw?.Error) ?? record(data?.Error);
  const status = raw?.ResponseStatus;
  const errorCode = apiError?.ErrorCode;
  const failed =
    root?.success === false ||
    data?.success === false ||
    (typeof status === "number" && status !== 1) ||
    (typeof errorCode === "number" && errorCode !== 0);

  if (!failed) return undefined;
  return (
    (typeof apiError?.ErrorMessage === "string" && apiError.ErrorMessage) ||
    (typeof data?.message === "string" && data.message) ||
    (typeof root?.message === "string" && root.message) ||
    "The fare rules service could not return terms."
  );
}
function collectTermsFields(
  value: unknown,
  path: string[] = [],
  fields: TermsField[] = [],
): TermsField[] {
  if (fields.length >= 30 || value === null || value === undefined) return fields;
  if (Array.isArray(value)) {
    value.slice(0, 10).forEach((item, index) => {
      collectTermsFields(item, [...path, `Rule ${index + 1}`], fields);
    });
    return fields;
  }
  const entry = record(value);
  if (entry) {
    Object.entries(entry).forEach(([key, item]) => {
      if (!/token|password|authorization/i.test(key)) {
        collectTermsFields(item, [...path, key], fields);
      }
    });
    return fields;
  }

  if (typeof value !== "string" && typeof value !== "number") return fields;
  const relevantField =
    path.length === 0 ||
    path.some((part) =>
      /rule|term|cancel|refund|date.?change|reschedul|policy|restriction|charge|remark|detail/i.test(
        part,
      ),
    );
  const text = String(value).trim();
  if (!relevantField || !text || fields.some((field) => field.value === text)) {
    return fields;
  }
  fields.push({
    label:
      path.length === 0
        ? "Fare rule"
        : path
            .slice(-2)
            .map((part) => part.replace(/([a-z])([A-Z])/g, "$1 $2"))
            .join(" · "),
    value: text,
  });
  return fields;
}
function normalizeQuote(raw: unknown): { quote: Quote; fare: Fare } {
  const root = record(raw);
  const response = (root?.rawTboResponse ? root : record(root?.data)) as
    | FareQuoteResponse
    | undefined;
  const summary = response?.data;
  const tbo = response?.rawTboResponse;
  const result = tbo?.Results;
  if (
    response?.success !== true ||
    tbo?.ResponseStatus !== 1 ||
    (tbo.Error?.ErrorCode ?? 0) !== 0 ||
    !summary ||
    !result
  ) {
    throw new Error(
      tbo?.Error?.ErrorMessage ||
        response?.message ||
        "Unable to confirm fare. Check the API response.",
    );
  }
  const total = summary.price?.total ?? result.Fare?.PublishedFare;
  if (
    typeof total !== "number" ||
    !Number.isFinite(total) ||
    total < 0 ||
    !result.ResultIndex ||
    !tbo.TraceId
  )
    throw new Error("Incomplete fare or booking reference.");
  const groups = result.Segments;
  if (!Array.isArray(groups) || !groups[0]?.length || groups.length > 2)
    throw new Error("Unsupported or missing itinerary.");
  const journey = (group: TboSegment[]): Journey => ({
    airlineName: group[0]?.Airline?.AirlineName || summary.airline,
    duration:
      group[group.length - 1]?.AccumulatedDuration ??
      group.reduce(
        (sum, seg) => sum + (seg.Duration ?? 0) + (seg.GroundTime ?? 0),
        0,
      ),
    stops: group.length - 1,
    segments: group.map((seg) => ({
      airlineCode: seg.Airline?.AirlineCode,
      flightNumber: seg.Airline?.FlightNumber,
      origin: seg.Origin?.Airport?.AirportCode,
      originCity: seg.Origin?.Airport?.CityName,
      destination: seg.Destination?.Airport?.AirportCode,
      destinationCity: seg.Destination?.Airport?.CityName,
      depTime: seg.Origin?.DepTime,
      arrTime: seg.Destination?.ArrTime,
      departureTerminal: seg.Origin?.Airport?.Terminal,
      arrivalTerminal: seg.Destination?.Airport?.Terminal,
      cabinBaggage: seg.CabinBaggage,
      baggage: seg.Baggage ?? undefined,
    })),
  });
  const passengerTypes = (result.FareBreakdown ?? []).flatMap((p) =>
    Number.isInteger(p.PassengerCount) &&
    p.PassengerCount > 0 &&
    p.PassengerCount <= 100
      ? Array.from({ length: p.PassengerCount }, () => p.PassengerType)
      : [],
  );
  const fare: Fare = {
    resultIndex: result.ResultIndex,
    isRefundable: result.IsRefundable,
    baggage: summary.baggage?.checkin,
    cabinBaggage: summary.baggage?.cabin,
    price: {
      currency: result.Fare?.Currency,
      total,
      base: summary.price?.base ?? result.Fare?.BaseFare,
      tax: summary.price?.taxes ?? result.Fare?.Tax,
    },
  };
  return {
    fare,
    quote: {
      flights: {
        outbound: journey(groups[0]),
        inbound: groups[1]?.length ? journey(groups[1]) : undefined,
      },
      passengerTypes,
      passportRequired: !!(
        result.IsPassportRequiredAtBook ||
        result.IsPassportRequiredAtTicket ||
        result.IsPassportFullDetailRequiredAtBook
      ),
      panRequired: !!(
        result.IsPanRequiredAtBook || result.IsPanRequiredAtTicket
      ),
      fullPassportRequired: result.IsPassportFullDetailRequiredAtBook,
      priceChanged: tbo.IsPriceChanged,
      baggageChanged: tbo.FlightDetailChangeInfo === "FlightBaggageChanged",
      fareClass: result.FareClassification?.Type,
      traceId: tbo.TraceId,
      gstMandatory: result.IsGSTMandatory,
    },
  };
}
function money(value: number | undefined, currency = "INR") {
  if (typeof value !== "number" || !Number.isFinite(value))
    return "Not provided";
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
    }).format(value);
  } catch {
    return `${currency} ${value}`;
  }
}
function time(value?: string) {
  return value?.match(/T(\d{2}:\d{2})/)?.[1] ?? "--:--";
}
function date(value?: string) {
  const d = value?.slice(0, 10);
  if (!d) return "";
  const parsed = new Date(`${d}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? d
    : parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}
function duration(value?: number) {
  return typeof value === "number"
    ? `${Math.floor(value / 60)}h ${value % 60}m`
    : "Not provided";
}
function JourneyCard({
  journey,
  fare,
  heading,
}: {
  journey: Journey;
  fare: Fare;
  heading: string;
}) {
  const segments = journey.segments ?? [];
  const first = segments[0];
  const last = segments[segments.length - 1];
  if (!first || !last) return null;
  return (
    <section className={card + " overflow-hidden"}>
      <div className="flex items-center gap-3 border-b border-slate-100 p-4 sm:p-5">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#F1E8FF] font-bold text-[#620BD6]">
          {first.airlineCode || <Plane size={20} />}
        </div>
        <div className="flex-1">
          <p className="text-xs text-slate-500">{heading}</p>
          <h2 className="font-bold text-slate-900">
            {journey.airlineName || first.airlineCode || "Flight"}
          </h2>
          <p className="text-xs text-slate-500">
            {segments
              .map((s) => `${s.airlineCode ?? ""} ${s.flightNumber ?? ""}`)
              .join(" · ")}
          </p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-[#F1E8FF] px-2.5 py-1 text-xs font-medium text-[#620BD6]">
          <ShieldCheck size={14} /> Fare quoted
        </span>
      </div>
      <div className="p-4 sm:p-6">
        <div className="grid grid-cols-[1fr_1.2fr_1fr] items-center gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-wide text-slate-500">
              DEPARTURE
            </p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight">
              {time(first.depTime)}
            </p>
            <p className="font-semibold">
              {first.origin}{" "}
              <span className="text-xs font-normal text-slate-500">
                {first.originCity}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {date(first.depTime)}
              {first.departureTerminal &&
                ` · Terminal ${first.departureTerminal}`}
            </p>
          </div>
          <div className="text-center text-xs text-slate-500">
            <p>{duration(journey.duration)}</p>
            <div className="my-2 flex items-center">
              <span className="h-2 w-2 rounded-full border border-slate-400" />
              <span className="h-px flex-1 bg-slate-300" />
              <Plane size={16} className="text-[#620BD6]" />
              <span className="h-px flex-1 bg-slate-300" />
              <span className="h-2 w-2 rounded-full border border-slate-400" />
            </div>
            <p>
              {(journey.stops ?? segments.length - 1) === 0
                ? "Non-stop"
                : `${journey.stops ?? segments.length - 1} stop(s)`}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold tracking-wide text-slate-500">
              ARRIVAL
            </p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight">
              {time(last.arrTime)}
            </p>
            <p className="font-semibold">
              {last.destination}{" "}
              <span className="text-xs font-normal text-slate-500">
                {last.destinationCity}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {date(last.arrTime)}
              {last.arrivalTerminal && ` · Terminal ${last.arrivalTerminal}`}
            </p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {[
            {
              name: "Cabin baggage",
              value: fare.cabinBaggage ?? first.cabinBaggage,
            },
            { name: "Check-in baggage", value: fare.baggage ?? first.baggage },
          ].map((b) => (
            <div
              key={b.name}
              className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
            >
              <Briefcase size={18} className="shrink-0 text-slate-500" />
              <div>
                <p className="text-[10px] uppercase text-slate-500">{b.name}</p>
                <p className="text-sm font-bold">
                  {b.value || "Not specified"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export default function FlightsDetails({
  traceId,
  resultIndex,
  passengerCount = 1,
  passportRequired = false,
  onContinue,
  onAddOn,
}: FlightsDetailsProps) {
  const [data, setData] = useState<{ quote: Quote; fare: Fare } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [terms, setTerms] = useState<unknown>(null);
  const [termsLoading, setTermsLoading] = useState(true);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [termsRetry, setTermsRetry] = useState(0);
  const [passengers, setPassengers] = useState<Passenger[]>(() =>
    Array.from(
      { length: Math.max(1, Math.floor(passengerCount) || 1) },
      emptyPassenger,
    ),
  );
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  useEffect(() => {
    if (!traceId || !resultIndex) return;
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await getFlightFareQuote(
          { traceId, resultIndex },
          controller.signal,
        );
        if (!controller.signal.aborted) {
          const normalized = normalizeQuote(response);
          setData(normalized);
          const count =
            normalized.quote.passengerTypes?.length ||
            Math.max(1, Math.floor(passengerCount) || 1);
          setPassengers((old) =>
            Array.from({ length: count }, (_, i) => old[i] ?? emptyPassenger()),
          );
        }
      } catch (e) {
        if (controller.signal.aborted || axios.isCancel(e)) return;
        const message = axios.isAxiosError(e)
          ? e.response?.data?.message
          : undefined;
        setError(
          typeof message === "string"
            ? message
            : e instanceof Error
              ? e.message
              : "Unable to confirm this fare.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [traceId, resultIndex, passengerCount, retry]);
  useEffect(() => {
    if (!traceId || !resultIndex) return;

    const controller = new AbortController();
    void (async () => {
      try {
        const response = await getFlightTerms(
          { traceId, resultIndex },
          controller.signal,
        );
        if (!controller.signal.aborted) {
          const responseError = getTermsResponseError(response);
          if (responseError) throw new Error(responseError);
          setTerms(response);
          setTermsError(null);
        }
      } catch (e) {
        if (controller.signal.aborted || axios.isCancel(e)) return;
        const message = axios.isAxiosError(e) ? e.response?.data?.message : undefined;
        setTermsError(
          typeof message === "string"
            ? message
            : e instanceof Error
              ? e.message
              : "Unable to load fare rules.",
        );
      } finally {
        if (!controller.signal.aborted) setTermsLoading(false);
      }
    })();

    return () => controller.abort();
  }, [traceId, resultIndex, termsRetry]);
  const actualCount =
    data?.quote.passengerTypes?.length ||
    Math.max(1, Math.floor(passengerCount) || 1);
  const needsPassport = passportRequired || !!data?.quote.passportRequired;
  const termsFields = collectTermsFields(terms);
  const update = (index: number, key: keyof Passenger, value: string) =>
    setPassengers((old) =>
      old.map((p, i) => (i === index ? { ...p, [key]: value } : p)),
    );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (
      !data ||
      !traceId ||
      !resultIndex ||
      !onContinue ||
      submitting ||
      data.quote.gstMandatory ||
      passengers.length !== actualCount
    )
      return;
    setSubmitError("");
    if (passengers.some((p) => !p.firstName.trim() || !p.lastName.trim())) {
      setSubmitError("Enter each passenger's full name.");
      return;
    }
    setSubmitting(true);
    try {
      await onContinue({
        traceId: data.quote.traceId ?? traceId,
        resultIndex: data.fare.resultIndex ?? resultIndex,
        passengers,
        phone,
        email,
      });
    } catch {
      setSubmitError("Unable to continue booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }
  const missing = !traceId || !resultIndex;
  const price = data?.fare.price;
  return (
    <main className="min-h-screen bg-[#F6F5FA] px-4 py-6 text-slate-900 sm:py-10">
      <div className="mx-auto max-w-[1120px]">
        <Link
          href="/flights/search"
          prefetch={false}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#620BD6]"
        >
          <ArrowLeft size={16} /> Back to flights
        </Link>
        <h1 className="mb-1 text-2xl font-extrabold">Review your flight</h1>
        <p className="mb-6 text-sm text-slate-500">
          Confirm your itinerary and enter traveller details.
        </p>
        {missing ? (
          <div role="alert" className={card + " p-5"}>
            Missing flight reference. Select a flight again.
          </div>
        ) : loading ? (
          <div
            role="status"
            aria-label="Loading flight review"
            className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]"
          >
            <span className="sr-only">Confirming current fare...</span>
            <div className="space-y-4">
              {[0, 1, 2].map((section) => (
                <section key={section} className={card + " space-y-4 p-5"}>
                  <Skeleton className="h-4 w-40 rounded" />
                  <Skeleton className="h-3 w-56 max-w-full rounded" />
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <Skeleton className="h-14 rounded-xl" />
                    <Skeleton className="h-14 rounded-xl" />
                    <Skeleton className="h-14 rounded-xl" />
                  </div>
                </section>
              ))}
            </div>
            <aside className={card + " space-y-4 p-5"}>
              <Skeleton className="h-4 w-32 rounded" />
              <Skeleton className="h-3 w-full rounded" />
              <Skeleton className="h-3 w-4/5 rounded" />
              <Skeleton className="mt-4 h-10 w-full rounded-xl" />
            </aside>
          </div>
        ) : error || !data ? (
          <div role="alert" className={card + " p-6"}>
            <AlertCircle className="mb-2 text-red-600" />
            <p>{error || "No fare available."}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError(null);
                setData(null);
                setRetry((n) => n + 1);
              }}
              className="mt-4 flex items-center gap-2 rounded-lg bg-[#620BD6] px-4 py-2 text-white"
            >
              <RefreshCw size={16} /> Try again
            </button>
          </div>
        ) : (
          <form
            onSubmit={submit}
            className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]"
          >
            <div className="space-y-4">
              {(data.quote.priceChanged || data.quote.baggageChanged) && (
                <div
                  role="status"
                  className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
                >
                  {data.quote.priceChanged && (
                    <p>The fare price has changed. Review the updated total.</p>
                  )}
                  {data.quote.baggageChanged && (
                    <p>
                      Baggage allowance has changed. Review the updated
                      allowance before booking.
                    </p>
                  )}
                </div>
              )}
              <JourneyCard
                journey={data.quote.flights!.outbound!}
                fare={data.fare}
                heading="Outbound flight"
              />
              {data.quote.flights?.inbound && (
                <JourneyCard
                  journey={data.quote.flights.inbound}
                  fare={data.fare}
                  heading="Return flight"
                />
              )}
              <details className={card + " group p-4"}>
                <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-bold">
                  <ShieldCheck size={17} className="text-[#620BD6]" />{" "}
                  Cancellation &amp; date change policy{" "}
                  <ChevronDown
                    size={16}
                    className="ml-auto group-open:rotate-180"
                  />
                </summary>
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                  <p>
                    {data.fare.isRefundable === true
                      ? "Refundable fare; airline charges may apply."
                      : data.fare.isRefundable === false
                        ? "Non-refundable fare."
                        : "Refundability not provided."}
                  </p>
                  {termsLoading ? (
                    <div
                      role="status"
                      aria-label="Loading fare rules"
                      className="space-y-2 py-2"
                    >
                      <span className="sr-only">Loading fare rules...</span>
                      <Skeleton className="h-3 w-full rounded" />
                      <Skeleton className="h-3 w-4/5 rounded" />
                    </div>
                  ) : termsError ? (
                    <div role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">
                      <p>{termsError}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setTerms(null);
                          setTermsError(null);
                          setTermsLoading(true);
                          setTermsRetry((count) => count + 1);
                        }}
                        className="mt-2 font-semibold underline underline-offset-2"
                      >
                        Retry fare rules
                      </button>
                    </div>
                  ) : termsFields.length > 0 ? (
                    <dl className="space-y-3">
                      {termsFields.map((field, index) => (
                        <div key={`${field.label}-${index}`}>
                          <dt className="font-semibold text-slate-700">
                            {field.label}
                          </dt>
                          <dd className="mt-0.5 whitespace-pre-wrap">
                            {containsFareRuleHtml(field.value) ? (
                              <FareRuleHtml html={field.value} />
                            ) : (
                              field.value
                            )}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p>Fare rules were not provided for this flight.</p>
                  )}
                </div>
              </details>
              <section className={card + " p-4 sm:p-5"}>
                <h2 className="mb-4 flex items-center gap-2 font-bold">
                  <Users size={18} className="text-[#620BD6]" /> Passenger
                  details
                </h2>
                {passengers.map((p, i) => (
                  <div
                    key={i}
                    className="mb-4 rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="mb-4 flex items-center gap-3">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-[#EEE5FC] text-sm font-bold text-[#620BD6]">
                        {i + 1}
                      </span>
                      <h3 className="text-sm font-bold">
                        Passenger {i + 1}
                        <span className="block text-xs font-normal text-slate-500">
                          {(
                            { 1: "Adult", 2: "Child", 3: "Infant" } as Record<
                              number,
                              string
                            >
                          )[data.quote.passengerTypes?.[i] ?? 0] || "Traveller"}
                        </span>
                      </h3>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-[90px_1fr_1fr]">
                      <label className={label}>
                        Title
                        <DropdownSelect
                          required
                          label={`Passenger ${i + 1} title`}
                          className={field}
                          value={p.title}
                          options={[
                            { label: "Select", value: "" },
                            "Mr",
                            "Ms",
                            "Mrs",
                            "Mx",
                          ]}
                          placeholder="Select"
                          onChange={(value) => update(i, "title", value)}
                        />
                      </label>
                      <label className={label}>
                        First / middle name
                        <input
                          required
                          className={field}
                          value={p.firstName}
                          onChange={(e) =>
                            update(i, "firstName", e.target.value)
                          }
                          placeholder="As on ID"
                        />
                      </label>
                      <label className={label}>
                        Last name
                        <input
                          required
                          className={field}
                          value={p.lastName}
                          onChange={(e) =>
                            update(i, "lastName", e.target.value)
                          }
                          placeholder="As on ID"
                        />
                      </label>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <label className={label}>
                        Gender
                        <DropdownSelect
                          required
                          label={`Passenger ${i + 1} gender`}
                          className={field}
                          value={p.gender}
                          options={[
                            { label: "Select", value: "" },
                            "Male",
                            "Female",
                            "Other",
                          ]}
                          placeholder="Select"
                          onChange={(value) => update(i, "gender", value)}
                        />
                      </label>
                      <div className={label}>
                        Date of birth
                        <DatePickerModal
                          label={`Passenger ${i + 1} date of birth`}
                          value={p.dob}
                          onChange={(value) => update(i, "dob", value)}
                          max={new Date().toLocaleDateString("en-CA")}
                          required
                          className={field}
                        />
                      </div>
                    </div>
                    <div className="mt-5 border-t border-slate-200 pt-4">
                      <h4 className="mb-3 flex items-center gap-2 text-sm font-bold">
                        <Contact size={16} className="text-[#620BD6]" /> Travel
                        documents
                      </h4>
                      <label className={label + " max-w-sm"}>
                        Passport number{" "}
                        {needsPassport ? "(required)" : "(optional)"}
                        <input
                          required={needsPassport}
                          className={field}
                          value={p.passport}
                          onChange={(e) =>
                            update(i, "passport", e.target.value.toUpperCase())
                          }
                          placeholder="Passport number"
                        />
                      </label>
                      {data.quote.fullPassportRequired && (
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <div className={label}>
                            Passport expiry
                            <DatePickerModal
                              label={`Passenger ${i + 1} passport expiry`}
                              required
                              value={p.passportExpiry}
                              onChange={(value) =>
                                update(i, "passportExpiry", value)
                              }
                              className={field}
                            />
                          </div>
                          <label className={label}>
                            Passport issuing country
                            <input
                              required
                              className={field}
                              value={p.passportCountry}
                              onChange={(e) =>
                                update(i, "passportCountry", e.target.value)
                              }
                            />
                          </label>
                        </div>
                      )}
                      {data.quote.panRequired && (
                        <label className={label + " mt-3 max-w-sm"}>
                          PAN number (required)
                          <input
                            required
                            pattern="[A-Z]{5}[0-9]{4}[A-Z]"
                            className={field}
                            value={p.pan}
                            onChange={(e) =>
                              update(i, "pan", e.target.value.toUpperCase())
                            }
                          />
                        </label>
                      )}
                    </div>
                  </div>
                ))}
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold">
                    <Mail size={16} className="text-[#620BD6]" /> Contact
                    information
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={label}>
                      Mobile number
                      <input
                        required
                        type="tel"
                        autoComplete="tel"
                        pattern="[+]?[0-9 ]{7,20}"
                        className={field}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91"
                      />
                    </label>
                    <label className={label}>
                      Email address
                      <input
                        required
                        type="email"
                        autoComplete="email"
                        className={field}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                      />
                    </label>
                  </div>
                </div>
              </section>
              <section>
                <h2 className="mb-3 font-bold">Customize your trip</h2>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      {
                        key: "seats",
                        name: "Seats",
                        desc: "Choose seats",
                        Icon: Armchair,
                      },
                      {
                        key: "meals",
                        name: "Meals",
                        desc: "Add meals",
                        Icon: Utensils,
                      },
                      {
                        key: "baggage",
                        name: "Baggage",
                        desc: "Add extra bags",
                        Icon: Luggage,
                      },
                    ] as const
                  ).map(({ key, name, desc, Icon }) => (
                    <button
                      key={key}
                      type="button"
                      disabled={!onAddOn}
                      onClick={() => onAddOn?.(key)}
                      className={
                        card +
                        " p-3 text-left enabled:hover:border-[#620BD6] disabled:opacity-70 sm:p-4"
                      }
                    >
                      <Icon size={21} className="mb-3 text-[#620BD6]" />
                      <p className="text-sm font-bold">{name}</p>
                      <p className="text-xs text-slate-500">
                        {onAddOn ? desc : "Not available yet"}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
              <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-xs text-amber-900">
                <h3 className="mb-2 flex items-center gap-2 font-bold">
                  <Info size={16} /> Important information
                </h3>
                <p>
                  Passenger names must match their travel documents. Check
                  airline check-in and destination document requirements before
                  departure.
                </p>
              </div>
            </div>
            <aside className={card + " p-5 lg:sticky lg:top-24"}>
              <h2 className="mb-5 font-bold">Fare summary</h2>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Base fare</dt>
                  <dd className="font-medium">
                    {money(price?.base, price?.currency)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Taxes &amp; fees</dt>
                  <dd className="font-medium">
                    {money(price?.tax, price?.currency)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-4">
                  <dt className="font-bold">Total amount</dt>
                  <dd className="text-xl font-extrabold">
                    {money(price?.total, price?.currency)}
                  </dd>
                </div>
              </dl>
              <p className="my-5 flex items-center justify-center gap-1 text-xs text-slate-500">
                <LockKeyhole size={13} /> Fare subject to final confirmation
              </p>
              <button
                type="submit"
                disabled={
                  !onContinue ||
                  submitting ||
                  data.quote.gstMandatory ||
                  passengers.length !== actualCount
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#620BD6] px-4 py-3 text-sm font-bold text-white enabled:hover:bg-[#5008B1] disabled:bg-slate-400"
              >
                {submitting ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <>
                    Continue booking <ArrowRight size={16} />
                  </>
                )}
              </button>
              {submitError && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                  {submitError}
                </p>
              )}
              {data.quote.gstMandatory && (
                <p className="mt-2 text-xs text-amber-800">
                  GST details are required. Booking is unavailable until GST
                  collection is integrated.
                </p>
              )}
              {!onContinue && (
                <p className="mt-2 text-xs text-slate-500">
                  Booking integration pending.
                </p>
              )}
             
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}

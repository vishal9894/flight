"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Check, LockKeyhole, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export interface PassengerSeat {
  key: string;
  name: string;
  deck: string;
  fare: number;
}

export interface BusPassengerTrip {
  fromName: string;
  toName: string;
  departureDate: string;
  departureTime: string;
  busName: string;
  busType: string;
  boardingName: string;
  boardingTime: string;
  droppingName: string;
  droppingTime: string;
  selectedSeats: PassengerSeat[];
  changeSeatsHref: string;
}

interface BusPassengerDetailsProps {
  trip: BusPassengerTrip;
}

type PassengerErrors = Partial<
  Record<"firstName" | "lastName" | "age" | "mobile" | "email", string>
>;

const FIELD_CLASS =
  "mt-1.5 h-10 w-full rounded-xl border border-[#E8E1F1] bg-[#F9F7FC] px-3 text-sm text-[#29243A] outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15";

function formatFare(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatClock(value: string) {
  const match = value.match(/T?(\d{2}):(\d{2})/);
  return match ? `${match[1]}:${match[2]}` : value || "--:--";
}

function formatDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function FormCard({
  title,
  badge,
  children,
}: {
  title: ReactNode;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#EEE8F6] bg-white p-4 shadow-[0_3px_14px_rgba(54,34,90,0.03)] sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold text-[#191526]">{title}</h2>
        {badge}
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-0 text-[10px] font-bold uppercase tracking-wide text-[#817A91]">
      {label}
      {children}
      {error && (
        <span className="mt-1 block text-[11px] font-medium normal-case tracking-normal text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}

function ProgressSteps() {
  const steps = ["Search", "Seats", "Passengers", "Pay"];
  return (
    <nav
      aria-label="Booking progress"
      className="flex items-center gap-2 overflow-x-auto text-[11px] font-semibold sm:gap-3"
    >
      {steps.map((step, index) => {
        const complete = index < 2;
        const active = index === 2;
        return (
          <div key={step} className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span
              aria-current={active ? "step" : undefined}
              className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${
                complete
                  ? "bg-[#0FA77A] text-white"
                  : active
                    ? "bg-brand text-white"
                    : "bg-[#EEEAF6] text-[#817A91]"
              }`}
            >
              {complete ? <Check size={12} /> : index + 1}
            </span>
            <span
              className={
                active ? "text-[#211C2C]" : complete ? "text-[#777181]" : "text-[#A49EAE]"
              }
            >
              {step}
            </span>
            {index < steps.length - 1 && (
              <span className="h-px w-5 bg-[#E3DDEE] sm:w-8" />
            )}
          </div>
        );
      })}
    </nav>
  );
}

export default function BusPassengerDetails({
  trip,
}: BusPassengerDetailsProps) {
  const { sessionUser, setOpenLogin } = useAuth();
  const [title, setTitle] = useState("Mr");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<"Male" | "Female">("Male");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [idType, setIdType] = useState("Aadhaar");
  const [idNumber, setIdNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "wallet">("upi");
  const [errors, setErrors] = useState<PassengerErrors>({});
  const [notice, setNotice] = useState("");

  const totalFare = trip.selectedSeats.reduce(
    (total, seat) => total + seat.fare,
    0,
  );
  const convenienceFee = 0;
  const total = totalFare + convenienceFee;
  const firstSeat = trip.selectedSeats[0];

  function submitPassengerDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: PassengerErrors = {};
    const mobileDigits = mobile.replace(/\D/g, "");
    const numericAge = Number(age);

    if (!firstName.trim()) nextErrors.firstName = "Enter the passenger's first name.";
    if (!lastName.trim()) nextErrors.lastName = "Enter the passenger's last name.";
    if (!Number.isInteger(numericAge) || numericAge < 1 || numericAge > 120) {
      nextErrors.age = "Enter a valid age.";
    }
    if (!/^[6-9]\d{9}$/.test(mobileDigits)) {
      nextErrors.mobile = "Enter a valid 10-digit mobile number.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    setErrors(nextErrors);
    setNotice("");

    if (Object.keys(nextErrors).length > 0) return;
    if (!sessionUser) {
      setOpenLogin(true);
      return;
    }

    setNotice(
      "Payment is not connected yet. No booking has been made and no payment has been taken.",
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7FC] pb-12 pt-5 sm:pt-7">
      <div className="mx-auto max-w-[1000px] px-4 sm:px-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <ProgressSteps />
          <Link
            href={trip.changeSeatsHref}
            className="shrink-0 text-[11px] font-bold text-brand hover:underline"
          >
            Change seats
          </Link>
        </div>

        <form
          noValidate
          onSubmit={submitPassengerDetails}
          className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,2fr)_312px]"
        >
          <div className="space-y-3.5">
            <FormCard
              title="Lead passenger"
              badge={
                firstSeat ? (
                  <span className="rounded-full bg-[#F1E9FB] px-2.5 py-1 text-[10px] font-extrabold text-brand">
                    Seat {firstSeat.name} - {firstSeat.deck} -{" "}
                    {formatFare(firstSeat.fare)}
                    {trip.selectedSeats.length > 1
                      ? ` +${trip.selectedSeats.length - 1} more`
                      : ""}
                  </span>
                ) : null
              }
            >
              <div className="grid gap-2 sm:grid-cols-[94px_minmax(0,1fr)_minmax(0,1fr)]">
                <Field label="Title">
                  <select
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    className={FIELD_CLASS}
                  >
                    <option>Mr</option>
                    <option>Ms</option>
                    <option>Mrs</option>
                    <option>Mx</option>
                  </select>
                </Field>
                <Field label="First name" error={errors.firstName}>
                  <input
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    placeholder="As on ID"
                    className={FIELD_CLASS}
                  />
                </Field>
                <Field label="Last name" error={errors.lastName}>
                  <input
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    placeholder="Surname"
                    className={FIELD_CLASS}
                  />
                </Field>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(130px,0.75fr)_minmax(220px,2.25fr)]">
                <Field label="Age" error={errors.age}>
                  <input
                    inputMode="numeric"
                    type="number"
                    min="1"
                    max="120"
                    step="1"
                    value={age}
                    onChange={(event) => setAge(event.target.value)}
                    placeholder="Yrs"
                    className={FIELD_CLASS}
                  />
                </Field>
                <fieldset className="min-w-0">
                  <legend className="text-[10px] font-bold uppercase tracking-wide text-[#817A91]">
                    Gender
                  </legend>
                  <div className="mt-1.5 grid h-10 grid-cols-2 gap-2">
                    {(["Male", "Female"] as const).map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={gender === value}
                        onClick={() => setGender(value)}
                        className={`rounded-xl border text-xs font-bold transition-colors ${
                          gender === value
                            ? "border-brand bg-[#F1E9FB] text-brand"
                            : "border-[#E8E1F1] bg-white text-[#696573] hover:border-[#CFC2E7]"
                        }`}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
            </FormCard>

            <FormCard title="Contact details">
              <p className="mb-3 text-[10px] leading-4 text-[#777181]">
                Your m-ticket is sent on WhatsApp/SMS to this number and a copy
                is sent to this email.
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Field label="Mobile number" error={errors.mobile}>
                  <span className="mt-1.5 flex h-10 gap-1.5">
                    <span className="grid w-11 shrink-0 place-items-center rounded-xl border border-[#E8E1F1] bg-[#F9F7FC] text-xs font-bold text-[#696573]">
                      +91
                    </span>
                    <input
                      autoComplete="tel-national"
                      inputMode="numeric"
                      type="tel"
                      maxLength={10}
                      value={mobile}
                      onChange={(event) =>
                        setMobile(event.target.value.replace(/\D/g, "").slice(0, 10))
                      }
                      placeholder="98765 43210"
                      className="h-10 min-w-0 flex-1 rounded-xl border border-[#E8E1F1] bg-[#F9F7FC] px-3 text-sm text-[#29243A] outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                    />
                  </span>
                </Field>
                <Field label="Email" error={errors.email}>
                  <input
                    autoComplete="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className={FIELD_CLASS}
                  />
                </Field>
              </div>
            </FormCard>

            <FormCard
              title={
                <span>
                  Lead passenger ID{" "}
                  <span className="font-medium text-[#817A91]">(optional)</span>
                </span> as unknown as string
              }
            >
              <p className="mb-3 text-[10px] leading-4 text-[#777181]">
                Add an ID only if you want it printed on the ticket.
              </p>
              <div className="grid gap-2 sm:grid-cols-[minmax(160px,0.8fr)_minmax(0,1.2fr)]">
                <Field label="ID type">
                  <select
                    value={idType}
                    onChange={(event) => setIdType(event.target.value)}
                    className={FIELD_CLASS}
                  >
                    <option>Aadhaar</option>
                    <option>PAN</option>
                    <option>Passport</option>
                    <option>Voter ID</option>
                    <option>Driving licence</option>
                  </select>
                </Field>
                <Field label="ID number">
                  <input
                    value={idNumber}
                    onChange={(event) => setIdNumber(event.target.value)}
                    placeholder={idType === "Aadhaar" ? "12-digit Aadhaar" : `${idType} number`}
                    className={FIELD_CLASS}
                  />
                </Field>
              </div>
            </FormCard>

            <FormCard title="Pay with">
              <div className="space-y-2">
                <label
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                    paymentMethod === "upi"
                      ? "border-brand bg-[#F4EDFF]"
                      : "border-[#EEE8F6] bg-white hover:border-[#CFC2E7]"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value="upi"
                    checked={paymentMethod === "upi"}
                    onChange={() => setPaymentMethod("upi")}
                    className="mt-0.5 accent-[#6814D8]"
                  />
                  <span>
                    <span className="block text-xs font-bold text-[#29243A]">
                      UPI - Cards - Net banking
                    </span>
                    <span className="mt-0.5 block text-[10px] text-[#777181]">
                      PhonePe, Google Pay, Paytm, all banks. You&apos;ll be
                      redirected to a secure payment page.
                    </span>
                  </span>
                </label>
                <label className="flex cursor-not-allowed items-start gap-2.5 rounded-xl border border-[#EEE8F6] bg-white p-3 opacity-60">
                  <input
                    type="radio"
                    name="payment-method"
                    value="wallet"
                    checked={paymentMethod === "wallet"}
                    onChange={() => setPaymentMethod("wallet")}
                    disabled
                    className="mt-0.5 accent-[#6814D8]"
                  />
                  <span>
                    <span className="block text-xs font-bold text-[#696573]">
                      Paymm Wallet
                    </span>
                    <span className="mt-0.5 block text-[10px] text-[#817A91]">
                      Sign in to pay from your wallet.
                    </span>
                  </span>
                </label>
              </div>
            </FormCard>
          </div>

          <aside className="lg:sticky lg:top-24">
            <section className="rounded-2xl border border-[#EEE8F6] bg-white p-4 shadow-[0_3px_14px_rgba(54,34,90,0.03)] sm:p-5">
              <h2 className="text-sm font-extrabold text-[#191526]">
                {trip.busName}
              </h2>
              <p className="mt-1 text-[10px] text-[#777181]">{trip.busType}</p>

              <dl className="mt-4 space-y-2 text-[11px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#817A91]">Route</dt>
                  <dd className="text-right font-bold text-[#29243A]">
                    {trip.fromName} - {trip.toName}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#817A91]">Date</dt>
                  <dd className="text-right font-bold text-[#29243A]">
                    {formatDate(trip.departureDate)} -{" "}
                    {formatClock(trip.departureTime)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#817A91]">Boarding</dt>
                  <dd className="max-w-[68%] text-right font-bold text-[#29243A]">
                    {trip.boardingName} - {formatClock(trip.boardingTime)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#817A91]">Dropping</dt>
                  <dd className="max-w-[68%] text-right font-bold text-[#29243A]">
                    {trip.droppingName} - {formatClock(trip.droppingTime)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#817A91]">
                    {trip.selectedSeats.length === 1 ? "Seat" : "Seats"}
                  </dt>
                  <dd className="text-right font-bold text-[#29243A]">
                    {trip.selectedSeats.map((seat) => seat.name).join(", ")}
                  </dd>
                </div>
              </dl>

              <div className="my-4 border-t border-[#EEE8F6]" />
              <div className="space-y-2 text-[11px]">
                {trip.selectedSeats.map((seat) => (
                  <div key={seat.key} className="flex justify-between gap-3">
                    <span className="text-[#817A91]">Seat {seat.name}</span>
                    <span className="font-semibold text-[#29243A]">
                      {formatFare(seat.fare)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between gap-3">
                  <span className="text-[#817A91]">Convenience fee</span>
                  <span className="font-semibold text-[#0F9D6E]">
                    {formatFare(convenienceFee)}
                  </span>
                </div>
              </div>
              <div className="mt-3 flex justify-between border-t border-[#EEE8F6] pt-3 text-sm font-extrabold text-[#191526]">
                <span>Total</span>
                <span>{formatFare(total)}</span>
              </div>

              <button
                type="submit"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#5910C8] px-4 py-3 text-xs font-extrabold text-white transition-colors hover:bg-[#4810A6]"
              >
                <LockKeyhole size={13} />
                {sessionUser ? "Pay" : "Sign in & pay"} {formatFare(total)}
              </button>
              <p className="mt-3 flex items-start gap-1.5 text-[9px] leading-[1.5] text-[#817A91]">
                <ShieldCheck size={12} className="mt-0.5 shrink-0" />
                Seat availability may change until booking is completed.
                Operator cancellation terms apply after booking.
              </p>

              {notice && (
                <p
                  role="status"
                  className="mt-3 rounded-xl border border-[#F2D2A3] bg-[#FFF8EC] p-3 text-[11px] leading-5 text-[#805300]"
                >
                  {notice}
                </p>
              )}
            </section>
          </aside>
        </form>
      </div>
    </div>
  );
}

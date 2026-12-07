
"use client";

import { useState } from "react";
import Link from "next/link";
import { Smartphone } from "lucide-react";

const RECHARGE_TYPES = [
  "Prepaid",
  "Postpaid",
  "DTH",
] as const;

type RechargeType = (typeof RECHARGE_TYPES)[number];

const OPERATORS: Record<RechargeType, string[]> = {
  Prepaid: ["Jio", "Airtel", "Vi", "BSNL"],

  Postpaid: ["Jio", "Airtel", "Vi", "BSNL"],

  DTH: [
    "Tata Play",
    "Dish TV",
    "Airtel Digital TV",
    "Sun Direct",
  ],
};

export default function RechargeCard() {
  const [rechargeType, setRechargeType] =
    useState<RechargeType>("Prepaid");

  const [mobileNumber, setMobileNumber] =
    useState("");

  const [operator, setOperator] =
    useState("");

  const isDTH = rechargeType === "DTH";

  const handleTypeChange = (type: RechargeType) => {
    if (type === rechargeType) return;

    setRechargeType(type);
    setMobileNumber("");
    setOperator("");
  };

  return (
    <section className="w-full pt-4 space-y-3">

      {/* Mobile number and recharge type */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.4fr_1fr]">

        {/* Mobile number / Subscriber ID */}
        <label className="flex min-h-[74px] min-w-0 flex-col justify-center gap-1.5 rounded-2xl border border-[#E5E1EB] bg-white px-3 py-3 transition-colors focus-within:border-brand">

          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#92909F]">
            {isDTH ? "Subscriber ID" : "Mobile number"}
          </span>

          <div className="flex min-w-0 items-center gap-2">

            {!isDTH && (
              <span className="shrink-0 text-sm font-bold text-[#514B60]">
                +91
              </span>
            )}

            <input
              type={isDTH ? "text" : "tel"}
              inputMode={isDTH ? "text" : "numeric"}
              autoComplete={isDTH ? "off" : "tel-national"}
              aria-label={
                isDTH ? "Subscriber ID" : "Mobile number"
              }
              value={mobileNumber}
              maxLength={isDTH ? 30 : 10}
              onChange={(event) => {
                const value = event.target.value;

                setMobileNumber(
                  isDTH
                    ? value
                    : value.replace(/\D/g, "").slice(0, 10)
                );
              }}
              placeholder={
                isDTH
                  ? "Enter subscriber ID"
                  : "Enter mobile number"
              }
              className="w-full min-w-0 border-0 bg-transparent p-0 text-base font-semibold text-[#191526] outline-none placeholder:text-[#92909F]"
            />
          </div>
        </label>

        {/* Prepaid / Postpaid / DTH tabs */}
        <div
          role="group"
          aria-label="Recharge type"
          className="grid min-h-[74px] grid-cols-3 items-center gap-1 rounded-2xl border border-[#E5E1EB] bg-[#F7F5FA] p-1.5"
        >
          {RECHARGE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={rechargeType === type}
              onClick={() => handleTypeChange(type)}
              className={`flex h-[42px] cursor-pointer items-center justify-center rounded-xl border-2 px-3 text-sm font-bold transition-all ${
                rechargeType === type
                  ? " border-transparent shadow-2xl bg-white text-brand"
                  : "border-transparent text-[#514B60] hover:bg-white/60"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Operator chips */}
      <div className="flex flex-wrap items-center gap-2">

        <span className="shrink-0 text-xs font-medium text-[#514B60]">
          Operators:
        </span>

        {OPERATORS[rechargeType].map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={operator === item}
            onClick={() => setOperator(item)}
            className={`flex h-[28px] shrink-0 cursor-pointer items-center justify-center rounded-full border px-3 text-xs font-medium transition-colors ${
              operator === item
                ? "border-brand bg-brand/10 text-brand"
                : "border-[#E5E1EB] bg-[#F7F5FA] text-[#191526] hover:border-brand/40"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* App information banner */}
      <div className="flex min-h-[70px] flex-col justify-between gap-3 rounded-2xl border border-[#E8DFC1] bg-[#FCF7E5] px-4 py-3 sm:flex-row sm:items-center">

        <div className="flex min-w-0 flex-1 items-center gap-3">

          <Smartphone
            size={18}
            strokeWidth={1.8}
            className="shrink-0 text-[#B39129]"
          />

          <p className="text-sm leading-relaxed text-[#191526]">
            Mobile &amp; DTH recharge is live in the
            Paymm app — continue with your existing
            account.
          </p>
        </div>

        {/* Continue in app CTA */}
        <Link
          href="/downloads"
          className="inline-flex h-10 w-full shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-brand px-6 text-sm font-bold text-white transition-all hover:bg-brand/90 active:scale-[0.98] sm:w-auto"
        >
          Continue in app
        </Link>
      </div>
    </section>
  );
}

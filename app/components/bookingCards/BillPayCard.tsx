
"use client";

import { useState } from "react";
import Link from "next/link";
import { Smartphone } from "lucide-react";
import DropdownSelect from "../DropdownSelect";

const BILL_CATEGORIES = [
  "Electricity",
  "Water",
  "Gas",
  "Broadband",
  "FASTag",
  "Credit card",
  "Insurance",
] as const;

type BillCategory = (typeof BILL_CATEGORIES)[number];

const PROVIDERS: Record<BillCategory, string[]> = {
  Electricity: [
    "BESCOM",
    "MSEDCL",
    "TNEB",
    "DGVCL",
    "APSPDCL",
    "KSEB",
    "Other",
  ],

  Water: [
    "BWSSB",
    "MCGM",
    "DJB",
    "CMWSSB",
    "Other",
  ],

  Gas: [
    "IGL",
    "MGL",
    "GAIL",
    "HPCL",
    "BPCL",
    "Other",
  ],

  Broadband: [
    "Airtel Xstream",
    "JioFiber",
    "ACT Fibernet",
    "BSNL",
    "Hathway",
    "Other",
  ],

  FASTag: [
    "NHAI",
    "HDFC",
    "ICICI",
    "Axis",
    "Paytm",
    "Other",
  ],

  "Credit card": [
    "HDFC",
    "ICICI",
    "SBI",
    "Axis",
    "Citibank",
    "Amex",
    "Other",
  ],

  Insurance: [
    "LIC",
    "HDFC Life",
    "ICICI Prudential",
    "SBI Life",
    "Max Life",
    "Other",
  ],
};

// Dynamic labels and placeholders
const FIELD_CONFIG: Record<
  BillCategory,
  {
    billerLabel: string;
    accountLabel: string;
    placeholder: string;
  }
> = {
  Electricity: {
    billerLabel: "Electricity biller",
    accountLabel: "Consumer number",
    placeholder: "As printed on your bill",
  },

  Water: {
    billerLabel: "Water biller",
    accountLabel: "Consumer number",
    placeholder: "As printed on your bill",
  },

  Gas: {
    billerLabel: "Gas provider",
    accountLabel: "Customer ID",
    placeholder: "Enter customer ID",
  },

  Broadband: {
    billerLabel: "Broadband provider",
    accountLabel: "Account number",
    placeholder: "Enter account number",
  },

  FASTag: {
    billerLabel: "FASTag provider",
    accountLabel: "Vehicle number",
    placeholder: "Enter vehicle number",
  },

  "Credit card": {
    billerLabel: "Credit card issuer",
    accountLabel: "Card number",
    placeholder: "Enter details in the app",
  },

  Insurance: {
    billerLabel: "Insurance provider",
    accountLabel: "Policy number",
    placeholder: "Enter policy number",
  },
};

// Shared field styling
const fieldClass = `
  flex min-h-[70px] min-w-0 flex-col
  justify-center gap-1 rounded-2xl
  border border-[#EAE7EF] bg-white
  px-3 py-3 transition-colors
  focus-within:border-brand
`;

const labelClass = `
  text-[11px] font-semibold uppercase
  tracking-wide text-[#92909F]
`;

export default function BillPayCard() {
  const [category, setCategory] =
    useState<BillCategory>("Electricity");

  const [provider, setProvider] = useState("");

  const [accountNumber, setAccountNumber] =
    useState("");

  const config = FIELD_CONFIG[category];

  // Reset fields when category changes
  const handleCategoryChange = (
    value: BillCategory,
  ) => {
    if (value === category) return;

    setCategory(value);
    setProvider("");
    setAccountNumber("");
  };

  return (
    <section className="w-full pt-4 space-y-3">

      {/* Bill category tabs */}
      <div
        role="group"
        aria-label="Bill category"
        className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1"
      >
        {BILL_CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            onClick={() =>
              handleCategoryChange(item)
            }
            className={`flex h-[38px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border px-4 text-sm font-bold transition-colors ${
              category === item
                ? "border-brand bg-brand/10 text-brand"
                : "border-[#EAE7EF] bg-[#FCFCFC] text-[#514B60] hover:border-brand/40"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Biller and consumer number */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        {/* Biller selection */}
        <div className={fieldClass}>
          <span className={labelClass}>
            {config.billerLabel}
          </span>

          <DropdownSelect
            label={config.billerLabel}
            value={provider}
            options={[
              {
                label: "Select biller",
                value: "",
              },
              ...PROVIDERS[category].map(
                (item) => ({
                  label: item,
                  value: item,
                }),
              ),
            ]}
            onChange={(value) => {
              setProvider(value);
              setAccountNumber("");
            }}
            placeholder="Select biller"
            containerClassName="w-full"
            className={`!h-auto !min-h-0 !w-full !justify-between !rounded-none !border-0 !bg-transparent !px-0 !py-0 !text-lg !font-semibold !shadow-none !ring-0 ${
              provider
                ? "!text-[#191526]"
                : "!text-[#92909F]"
            }`}
          />
        </div>

        {/* Consumer / account number */}
        <label className={fieldClass}>
          <span className={labelClass}>
            {config.accountLabel}
          </span>

          <input
            type="text"
            autoComplete="off"
            aria-label={config.accountLabel}
            value={accountNumber}
            disabled={category === "Credit card"}
            onChange={(event) =>
              setAccountNumber(event.target.value)
            }
            placeholder={config.placeholder}
            className="w-full min-w-0 border-0 bg-transparent p-0 text-lg font-semibold text-[#191526] outline-none placeholder:font-medium placeholder:text-[#92909F] disabled:cursor-not-allowed"
          />
        </label>
      </div>

      {/* App information banner */}
      <div className="flex min-h-[70px] flex-col justify-between gap-3 rounded-2xl border border-[#E8DFC1] bg-[#FCF7E5] px-4 py-3 sm:flex-row sm:items-center">

        {/* Information text */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Smartphone
            size={18}
            strokeWidth={1.8}
            className="shrink-0 text-[#B39129]"
          />

          <p className="text-sm leading-relaxed text-[#191526]">
            Bill payment is live in the Paymm app —
            continue with your existing account.
          </p>
        </div>

        {/* Continue in app button */}
        <Link
          href="/downloads"
          className="inline-flex h-10 w-full shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-brand px-6 text-sm font-bold text-white transition-all hover:bg-brand/90 active:scale-[0.98] sm:w-auto"
        >
          Continue in app
        </Link>
      </div>

      {/* Bottom divider */}
      <div className="border-t border-[#EAE7EF]" />

    </section>
  );
}

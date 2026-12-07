"use client";

import { useState } from "react";
import DatePickerModal from "./DatePickerModal";

export default function HotelSearchDates() {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <span className="field-label">Check-in</span>
        <DatePickerModal
          label="Check-in"
          value={checkIn}
          onChange={setCheckIn}
          className="h-12 rounded-lg border border-hair bg-white px-3 text-sm font-semibold text-ink"
        />
      </div>
      <div>
        <span className="field-label">Check-out</span>
        <DatePickerModal
          label="Check-out"
          value={checkOut}
          onChange={setCheckOut}
          min={checkIn || undefined}
          className="h-12 rounded-lg border border-hair bg-white px-3 text-sm font-semibold text-ink"
        />
      </div>
    </div>
  );
}

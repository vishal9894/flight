"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";

interface DatePickerModalProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  required?: boolean;
  className?: string;
}

function dateKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function parseDate(value?: string) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function displayDate(value: string) {
  const date = parseDate(value);
  return date
    ? date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";
}

export default function DatePickerModal({
  label,
  value,
  onChange,
  min,
  max,
  required = false,
  className = "",
}: DatePickerModalProps) {
  const [open, setOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => new Date());
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogTitleId = useId();

  const currentDate = parseDate(value);
  const monthStart = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth(),
    1,
  );
  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0,
  ).getDate();
  const leadingDays = (monthStart.getDay() + 6) % 7;
  const calendarDays = Array.from(
    { length: leadingDays + daysInMonth },
    (_, index) => (index < leadingDays ? null : index - leadingDays + 1),
  );
  const monthLabel = visibleMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
  const previousMonthEnd = dateKey(
    new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 0),
  );
  const nextMonthStart = dateKey(monthStart);
  const canGoPrevious = !min || previousMonthEnd >= min;
  const canGoNext = !max || nextMonthStart <= max;

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const openPicker = () => {
    const initialDate = currentDate ?? parseDate(min) ?? new Date();
    setVisibleMonth(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
    setOpen(true);
  };

  const closePicker = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const selectDate = (day: number) => {
    const selectedDate = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth(),
      day,
    );
    const selectedKey = dateKey(selectedDate);
    if ((min && selectedKey < min) || (max && selectedKey > max)) return;
    onChange(selectedKey);
    closePicker();
  };

  return (
    <div className="relative w-full">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${label}${value ? `, ${displayDate(value)}` : ""}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={openPicker}
        className={`flex w-full items-center justify-between gap-2 text-left ${className}`}
      >
        <span className={value ? "" : "text-[#92909F]"}>
          {displayDate(value) || "Select date"}
        </span>
        <CalendarDays size={17} aria-hidden="true" className="shrink-0 opacity-70" />
      </button>

      <input
        ref={inputRef}
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        value={value}
        min={min}
        max={max}
        required={required}
        onChange={() => undefined}
        onInvalid={(event) => {
          event.preventDefault();
          triggerRef.current?.focus();
        }}
        className="pointer-events-none absolute left-1 top-1 h-px w-px opacity-0"
      />

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[1200] flex items-center justify-center bg-[#171127]/55 p-4 backdrop-blur-sm"
            onClick={(event) => {
              if (event.target === event.currentTarget) closePicker();
            }}
          >
            <section
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={dialogTitleId}
              onKeyDown={(event) => {
                if (event.key === "Tab") {
                  const focusable =
                    dialogRef.current?.querySelectorAll<HTMLElement>(
                      'button:not([disabled])',
                    );
                  if (!focusable?.length) return;
                  const first = focusable[0];
                  const last = focusable[focusable.length - 1];
                  if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                  } else if (
                    !event.shiftKey &&
                    document.activeElement === last
                  ) {
                    event.preventDefault();
                    first.focus();
                  }
                }
              }}
              className="w-full max-w-[380px] rounded-2xl bg-white p-5 shadow-[0_24px_80px_rgba(13,10,30,0.3)]"
            >
              <header className="mb-5 flex items-center justify-between">
                <div>
                  <h2
                    id={dialogTitleId}
                    className="text-lg font-extrabold text-[#191526]"
                  >
                    {label}
                  </h2>
                  <p className="mt-0.5 text-sm text-[#696573]">
                    Choose a date
                  </p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  aria-label="Close date picker"
                  onClick={closePicker}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F4F8] text-[#36445A] hover:bg-[#E7ECF3]"
                >
                  <X size={17} />
                </button>
              </header>

              <div className="mb-4 flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Previous month"
                  disabled={!canGoPrevious}
                  onClick={() =>
                    setVisibleMonth(
                      new Date(
                        visibleMonth.getFullYear(),
                        visibleMonth.getMonth() - 1,
                        1,
                      ),
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#514B60] hover:bg-[#F3F0FC] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={18} />
                </button>
                <h3 aria-live="polite" className="text-sm font-bold text-[#191526]">
                  {monthLabel}
                </h3>
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={!canGoNext}
                  onClick={() =>
                    setVisibleMonth(
                      new Date(
                        visibleMonth.getFullYear(),
                        visibleMonth.getMonth() + 1,
                        1,
                      ),
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#514B60] hover:bg-[#F3F0FC] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="mb-2 grid grid-cols-7 text-center text-xs font-semibold text-[#92909F]">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                  (weekday) => (
                    <span key={weekday} className="py-2">
                      {weekday}
                    </span>
                  ),
                )}
              </div>

              <div className="grid grid-cols-7 gap-y-1">
                {calendarDays.map((day, index) => {
                  if (day === null) {
                    return <span key={`empty-${index}`} aria-hidden="true" />;
                  }

                  const dayKey = dateKey(
                    new Date(
                      visibleMonth.getFullYear(),
                      visibleMonth.getMonth(),
                      day,
                    ),
                  );
                  const isDisabled =
                    (!!min && dayKey < min) || (!!max && dayKey > max);
                  const isSelected = dayKey === value;

                  return (
                    <button
                      key={dayKey}
                      type="button"
                      aria-label={new Date(
                        visibleMonth.getFullYear(),
                        visibleMonth.getMonth(),
                        day,
                      ).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                      aria-pressed={isSelected}
                      disabled={isDisabled}
                      onClick={() => selectDate(day)}
                      className={`mx-auto grid h-10 w-10 place-items-center rounded-full text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:text-[#D4D0DC] ${
                        isSelected
                          ? "bg-brand text-white"
                          : "text-[#29243A] hover:bg-brand-soft hover:text-brand"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
}

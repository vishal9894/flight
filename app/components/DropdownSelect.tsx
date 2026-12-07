"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Bus as BusIcon,
  Check,
  ChevronDown,
  Hotel as HotelIcon,
  MapPin,
  Plane,
  Search,
  X,
} from "lucide-react";

type SelectOption = {
  label: string;
  value: string;
  description?: string;
  meta?: string;
};

type SelectionIcon = "plane" | "bus" | "hotel" | "location";

type DropdownSelectProps = {
  value?: string;
  defaultValue?: string;
  options: Array<string | SelectOption>;
  onChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
  containerClassName?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  modal?: boolean;
  modalTitle?: string;
  optionIcon?: SelectionIcon;
};

type MenuPosition = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

function getMenuPosition(
  trigger: HTMLButtonElement,
  optionCount: number,
): MenuPosition {
  const rect = trigger.getBoundingClientRect();
  const gap = 8;
  const desiredHeight = Math.min(256, optionCount * 44 + 12);
  const availableAbove = Math.max(0, rect.top - gap);
  const availableBelow = Math.max(0, window.innerHeight - rect.bottom - gap);
  const openAbove =
    availableBelow < desiredHeight && availableAbove > availableBelow;
  const availableSpace = openAbove ? availableAbove : availableBelow;
  const maxHeight = Math.max(1, Math.min(desiredHeight, availableSpace));
  const width = Math.min(
    Math.max(rect.width, 180),
    Math.max(1, window.innerWidth - gap * 2),
  );
  const left = Math.max(
    gap,
    Math.min(rect.left, window.innerWidth - width - gap),
  );

  return {
    top: openAbove
      ? rect.top - gap - maxHeight
      : Math.min(
          rect.bottom + gap,
          window.innerHeight - maxHeight - gap,
        ),
    left,
    width,
    maxHeight,
  };
}

export default function DropdownSelect({
  value,
  defaultValue = "",
  options,
  onChange,
  label,
  placeholder = "Select an option",
  required = false,
  className = "",
  containerClassName = "",
  searchable = false,
  searchPlaceholder = "Search options",
  modal = false,
  modalTitle,
  optionIcon = "location",
}: DropdownSelectProps) {
  const [open, setOpen] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const [searchTerm, setSearchTerm] = useState("");
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const listId = useId();
  const dialogTitleId = useId();
  const normalizedOptions = options.map((option) =>
    typeof option === "string"
      ? { label: option, value: option }
      : option,
  );
  const selectedValue = value ?? uncontrolledValue;
  const selected = normalizedOptions.find((option) => option.value === selectedValue);
  const activeIndex = normalizedOptions.findIndex((option) => option.value === selectedValue);
  const optionCount = normalizedOptions.length;
  const filteredOptions = searchable
    ? normalizedOptions.filter((option) =>
        `${option.label} ${option.description ?? ""} ${option.meta ?? ""}`
          .toLowerCase()
          .includes(searchTerm.trim().toLowerCase()),
      )
    : normalizedOptions;
  const OptionIcon = {
    plane: Plane,
    bus: BusIcon,
    hotel: HotelIcon,
    location: MapPin,
  }[optionIcon];

  useEffect(() => {
    if (!open || modal) return;

    const updatePosition = () => {
      if (triggerRef.current) {
        setMenuPosition(getMenuPosition(triggerRef.current, optionCount));
      }
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target) &&
        !listRef.current?.contains(event.target) &&
        !dialogRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [modal, open, optionCount]);

  useEffect(() => {
    if (open && searchable) searchInputRef.current?.focus();
  }, [open, searchable]);

  useEffect(() => {
    if (!open || !modal) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [modal, open]);

  const closeMenu = () => {
    setOpen(false);
    setSearchTerm("");
    triggerRef.current?.focus();
  };

  const choose = (option: SelectOption) => {
    if (value === undefined) setUncontrolledValue(option.value);
    onChange?.(option.value);
    setInvalid(false);
    inputRef.current?.setCustomValidity("");
    closeMenu();
  };

  const openMenu = () => {
    if (!modal && triggerRef.current) {
      setMenuPosition(getMenuPosition(triggerRef.current, optionCount));
    }
    setSearchTerm("");
    setOpen(true);
  };

  return (
    <div
      ref={containerRef}
      className={`relative min-w-0  ${
        containerClassName || "w-full"
      }`}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={required && label ? `${label} (required)` : label}
        aria-haspopup={modal ? "dialog" : "listbox"}
        aria-expanded={open}
        aria-controls={listId}
        data-invalid={invalid}
        onClick={() => {
          if (open) {
            closeMenu();
          } else {
            openMenu();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            closeMenu();
            return;
          }
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) {
              openMenu();
              return;
            }
            const direction = event.key === "ArrowDown" ? 1 : -1;
            const nextIndex =
              (activeIndex + direction + normalizedOptions.length) %
              normalizedOptions.length;
            const next = normalizedOptions[nextIndex];
            if (next) {
              if (value === undefined) setUncontrolledValue(next.value);
              onChange?.(next.value);
            }
          }
        }}
        className={`relative flex h-[50px] w-full items-center justify-between gap-3 rounded-xl border border-[#E5E1EB] bg-white px-4 text-left text-sm font-semibold text-[#191526] shadow-[0_1px_2px_rgba(25,21,38,0.04)] outline-none transition-all hover:border-brand/40 hover:bg-[#FCFBFE] focus:border-brand focus:ring-4 focus:ring-brand/10 data-[invalid=true]:border-red-500 ${className}`}
      >
        <span className={`truncate ${selected ? "" : "text-[#92909F]"}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 text-[#777184] transition-transform duration-200 ${
            open ? "rotate-180 text-brand" : ""
          }`}
        />
      </button>

      <input
        ref={inputRef}
        tabIndex={-1}
        aria-hidden="true"
        value={selectedValue}
        required={required}
        onChange={() => undefined}
        className="pointer-events-none absolute left-1 top-1 h-px w-px opacity-0"
        onInvalid={(event) => {
          event.preventDefault();
          setInvalid(true);
          triggerRef.current?.focus();
        }}
      />

      {open &&
        modal &&
        createPortal(
          <div
            className="fixed inset-0 z-[1100] flex items-center justify-center bg-[#171127]/55 p-4 backdrop-blur-sm animate-subtle-pop"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeMenu();
            }}
          >
            <section
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={dialogTitleId}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.stopPropagation();
                  closeMenu();
                  return;
                }
                if (event.key === "Tab") {
                  const focusable =
                    dialogRef.current?.querySelectorAll<HTMLElement>(
                      'input:not([disabled]), button:not([disabled])',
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
              className="flex max-h-[min(82vh,640px)] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_80px_rgba(13,10,30,0.3)]"
            >
              <header className="flex shrink-0 items-center justify-between border-b border-[#EDF0F5] px-5 py-4">
                <h2
                  id={dialogTitleId}
                  className="text-base font-extrabold text-[#202B40]"
                >
                  {modalTitle ?? label ?? "Select an option"}
                </h2>
                <button
                  type="button"
                  aria-label="Close selection dialog"
                  onClick={closeMenu}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F4F8] text-[#36445A] transition-colors hover:bg-[#E7ECF3]"
                >
                  <X size={17} />
                </button>
              </header>

              {searchable && (
                <label className="mx-4 mt-4 flex shrink-0 items-center gap-2.5 rounded-xl border border-[#DFE5ED] bg-white px-3.5 py-3 shadow-sm focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
                  <MapPin
                    size={17}
                    aria-hidden="true"
                    className="shrink-0 text-[#8794A8]"
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    aria-label={label ? `Search ${label}` : searchPlaceholder}
                    placeholder={searchPlaceholder}
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-sm text-[#202B40] outline-none placeholder:text-[#97A3B5]"
                  />
                </label>
              )}

              <div
                id={listId}
                role="listbox"
                aria-label={label}
                className="mt-3 min-h-0 flex-1 overflow-y-auto px-3 pb-3"
              >
                {filteredOptions.length > 0 ? (
                  filteredOptions.map((option) => {
                    const isSelected = option.value === selectedValue;
                    return (
                      <button
                        key={`${option.value}-${option.label}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => choose(option)}
                        className={`flex w-full items-center justify-between gap-4 rounded-xl px-3 py-3 text-left transition-colors ${
                          isSelected
                            ? "bg-[#F3F0FC]"
                            : "hover:bg-[#F7F8FA]"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0F4F8] text-[#718098]">
                            <OptionIcon size={16} />
                          </span>
                          <span className="min-w-0">
                            <span
                              className={`block truncate text-sm font-bold ${
                                isSelected
                                  ? "text-brand"
                                  : "text-[#263248]"
                              }`}
                            >
                              {option.label}
                            </span>
                            {option.description && (
                              <span className="mt-0.5 block truncate text-xs text-[#7D899B]">
                                {option.description}
                              </span>
                            )}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          {option.meta && (
                            <span className="text-sm font-extrabold text-[#DCE3EC]">
                              {option.meta}
                            </span>
                          )}
                          {isSelected && (
                            <Check size={16} className="text-brand" />
                          )}
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <p className="px-3 py-10 text-center text-sm text-[#7D899B]">
                    No matching options
                  </p>
                )}
              </div>
            </section>
          </div>,
          document.body,
        )}
      {open &&
        !modal &&
        menuPosition &&
        createPortal(
          <div
            ref={listRef}
            style={{
              position: "fixed",
              top: menuPosition.top,
              left: menuPosition.left,
              width: menuPosition.width,
              maxHeight: menuPosition.maxHeight,
            }}
            className="z-[1000] flex flex-col overflow-hidden rounded-2xl border border-[#E9E4F1] bg-white p-1.5 shadow-[0_18px_48px_rgba(37,25,74,0.18)] ring-1 ring-black/[0.03] animate-subtle-down"
          >
            {searchable && (
              <label className="flex shrink-0 items-center gap-2 border-b border-[#F0ECF5] px-2 py-2">
                <Search size={15} aria-hidden="true" className="text-[#92909F]" />
                <input
                  ref={searchInputRef}
                  type="search"
                  aria-label={label ? `Search ${label}` : searchPlaceholder}
                  placeholder={searchPlaceholder}
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#191526] outline-none placeholder:text-[#92909F]"
                />
              </label>
            )}
            <div
              id={listId}
              role="listbox"
              aria-label={label}
              className="min-h-0 flex-1 overflow-y-auto"
            >
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => {
                  const isSelected = option.value === selectedValue;
                  return (
                    <button
                      key={`${option.value}-${option.label}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => choose(option)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                        isSelected
                          ? "bg-brand-soft font-bold text-brand"
                          : "text-[#514B60] hover:bg-[#F7F5FA] hover:text-[#191526]"
                      }`}
                    >
                      <span className="truncate">{option.label}</span>
                      {isSelected && <Check size={15} className="shrink-0" />}
                    </button>
                  );
                })
              ) : (
                <p className="px-3 py-4 text-center text-sm text-[#777184]">
                  No matching options
                </p>
              )}
            </div>
          </div>,
          document.body,
        )}
      {invalid && (
        <span className="sr-only" role="alert">
          Please select an option.
        </span>
      )}
    </div>
  );
}

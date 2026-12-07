"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import { FaGooglePlay, FaApple } from "react-icons/fa";

import {
  Plane,
  Hotel,
  Bus,
  Smartphone,
  Package,
  BookOpen,
  Briefcase,
  LifeBuoy,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import LoginModal from "./loginModal";

const SERVICES = [
  {
    name: "Flights",
    href: "/flights",
    icon: Plane,
    tint: "bg-[#F1E8FF] text-[#6200D9]",
  },
  {
    name: "Hotels",
    href: "/hotels/search",
    icon: Hotel,
    tint: "bg-[#FFE9E3] text-[#C2410C]",
  },
  {
    name: "Buses",
    href: "/bus",
    icon: Bus,
    tint: "bg-[#E0F5F1] text-[#0E7C66]",
  },
  {
    name: "Recharge & Bills",
    href: "/downloads",
    icon: Smartphone,
    tint: "bg-[#FFF5D6] text-[#B58A12]",
  },
  {
    name: "Packages",
    href: "/packages",
    icon: Package,
    tint: "bg-[#E3F0FF] text-[#4338CA]",
  },
  {
    name: "Blog",
    href: "/blog",
    icon: BookOpen,
    tint: "bg-[#E0F5EB] text-[#059669]",
  },
];

const MENU_LINKS = [
  {
    name: "My bus bookings",
    href: "/bookings/bus",
    icon: Briefcase,
  },
  {
    name: "My flight bookings",
    href: "/bookings/flights",
    icon: Plane,
  },
  {
    name: "Download app",
    href: "/downloads",
    icon: Smartphone,
  },
  {
    name: "Support",
    href: "/contact",
    icon: LifeBuoy,
  },
];

const Header = () => {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, sessionUser, logout, openLogin, setOpenLogin } = useAuth();

  const closeMenu = () => setIsMenuOpen(false);

  // Format phone number for display (with 91 prefix)
  const formatPhone = (phone?: string) => {
    if (!phone) return "";
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.startsWith("91")) return cleaned;
    if (cleaned.length === 10) return "91" + cleaned;
    return cleaned;
  };

  // Prevent background scrolling and close on Escape
  useEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    const mediaQuery = window.matchMedia("(min-width: 1280px)");

    const handleResize = () => {
      if (mediaQuery.matches) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    mediaQuery.addEventListener("change", handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, [isMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-6 px-4 lg:px-6">
          {/* Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5"
            aria-label="Paymm home"
          >
            <span className="relative h-9 w-9 overflow-hidden rounded-xl">
              <Image
                src="/paymm.png"
                alt="Paymm"
                fill
                sizes="36px"
                className="object-cover"
                priority
              />
            </span>

            <span className="text-2xl font-extrabold tracking-tight text-brand">
              Paymm
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden  xl:block ">
            <ul className="flex items-center ">
              {SERVICES.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

                return (
                  <li key={item.name}>
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`px-3.5 py-2 rounded-full text-sm font-bold transition-colors ${isActive && item.href !== "/downloads" ? "bg-brand-soft text-brand" : "text-ink-2 hover:text-ink hover:bg-brand-soft/60"}`}
                    >
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <Link
              href="/downloads"
              className="btn-outline inline-flex items-center gap-2 whitespace-nowrap px-4 py-2 text-sm"
            >
              <FaGooglePlay size={12} />
              <FaApple size={14} />
              Download App
            </Link>

            <Link
              href="/contact"
              className="btn-ghost px-3 py-2 text-sm text-gray-600 hover:text-brand"
            >
              Support
            </Link>

            {sessionUser && user ? (
              <div className="flex items-center gap-2 pl-2 ml-1 border-l border-gray-200">
                <div className="flex items-center gap-2 rounded-full bg-gray-50 px-3 py-1.5">
                  {user.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-brand-soft text-brand flex items-center justify-center">
                      <span className="text-sm font-bold">{user.name?.charAt(0)?.toUpperCase()}</span>
                    </div>
                  )}
                  <span className="text-sm font-semibold text-gray-800 max-w-[120px] truncate">
                    {user.name || user.phone}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="w-8 h-8 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 flex items-center justify-center transition-colors"
                  title="Sign out"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                </button>
              </div>
            ) : (
              <button className="btn-primary whitespace-nowrap px-5 py-2.5 text-sm" onClick={() => setOpenLogin(true)}>
                Login / Sign up
              </button>
            )}
          </div>
          {/* Mobile Actions */}
          <div className="flex shrink-0 items-center gap-3 xl:hidden">
            {sessionUser && user ? (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-brand-soft text-brand flex items-center justify-center">
                  {user.picture ? (
                    <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold">{user.name?.charAt(0)?.toUpperCase()}</span>
                  )}
                </div>
                <span className="text-sm font-medium text-gray-800 hidden sm:block max-w-[100px] truncate">
                  {user.name}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setOpenLogin(true)}
                className="btn-primary whitespace-nowrap  px-4 py-2 text-sm"
              >
                Login
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-800 hover:bg-gray-100"
              aria-label="Open menu"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
            >
              <Menu size={24} strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[100] xl:hidden">
          {/* Blurred Background */}
          <div
            onClick={closeMenu}
            className="absolute inset-0 bg-[#171329]/45 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Menu Panel */}
          <nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            className="mobile-menu-enter absolute right-0 top-0 max-h-[100dvh] w-full max-w-[384px] overflow-y-auto overscroll-contain rounded-2xl bg-white p-5 shadow-2xl"
          >
            {/* Menu Header */}
            <div className="mb-6 flex items-center justify-between">
              <Link
                href="/"
                onClick={closeMenu}
                className="text-xl font-extrabold text-brand"
              >
                Paymm
              </Link>

              <button
                type="button"
                onClick={closeMenu}
                aria-label="Close menu"
                className="rounded-lg p-2 text-gray-800 transition-colors hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Services Grid */}
            <ul className="grid grid-cols-3 gap-2">
              {SERVICES.map((item) => {
                const Icon = item.icon;

                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      className="flex h-full min-h-[86px] flex-col items-center justify-start gap-2 rounded-2xl border border-gray-100 px-2 py-3 text-center shadow-sm transition-colors hover:border-brand/30 hover:bg-gray-50"
                    >
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.tint}`}
                      >
                        <Icon size={20} strokeWidth={1.8} />
                      </span>

                      <span className="text-[11px] font-semibold leading-tight text-gray-900">
                        {item.name}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Booking and Support Links */}
            <ul className="mt-5 divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-100 shadow-sm">
              {MENU_LINKS.map((item) => {
                const Icon = item.icon;

                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-gray-50"
                    >
                      <Icon
                        size={18}
                        strokeWidth={1.8}
                        className="shrink-0 text-gray-400"
                      />

                      <span className="flex-1 text-sm font-medium text-gray-800">
                        {item.name}
                      </span>

                      <ChevronRight size={16} className="text-gray-400" />
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* User Info / Login Button */}
            {sessionUser && user ? (
              <div className="mt-6 p-4 bg-gray-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  {user.picture ? (
                    <img src={user.picture} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-brand-soft text-brand flex items-center justify-center">
                      <span className="text-lg font-bold">{user.name?.charAt(0)?.toUpperCase()}</span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{user.name}</p>
                    {user.phone && (
                      <p className="text-xs text-gray-500 font-mono">{formatPhone(user.phone)}</p>
                    )}
                    {user.email && !user.phone && (
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    )}
                  </div>
                  <button
                    onClick={() => { logout(); closeMenu(); }}
                    className="w-8 h-8 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 flex items-center justify-center transition-colors"
                    title="Sign out"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => { closeMenu(); setOpenLogin(true); }}
                className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-brand text-sm font-bold text-white transition-colors hover:bg-brand/90"
              >
                Login / Sign up
              </button>
            )}

            {/* Support Information */}
            <p className="mt-4 text-center text-[11px] leading-relaxed text-gray-400">
              Phone support Mon–Sat, 9 AM – 6 PM IST · Email support 7 days a
              week
            </p>
          </nav>
        </div>
      )}

      {openLogin && (
        <LoginModal 
          isOpen={openLogin} 
          onClose={() => setOpenLogin(false)} 
          onLogin={(userData) => { console.log("Login success", userData); }}
          onGoogleLogin={async () => { console.log("Google login"); }}
        />
      )}
    </>
  );
};

export default Header;
